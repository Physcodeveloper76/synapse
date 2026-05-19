"""
proxy.py — Synapse FastAPI reverse proxy
Forwards all /api/* requests to the Java backend on localhost:8080.
Run with: uvicorn proxy:app --host 0.0.0.0 --port 5000
"""

import os
import uvicorn
from contextlib import asynccontextmanager
from pathlib import Path
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

BACKEND_URL  = f"http://localhost:{os.getenv('BACKEND_PORT', '8080')}"
PROXY_PORT   = int(os.getenv("PROXY_PORT", "5000"))
ALLOWED_ORIGINS = os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:3000").split(",")

# Persistent async client — reuse connections
_client: httpx.AsyncClient | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Modern lifespan handler — replaces deprecated on_event('startup'/'shutdown')."""
    global _client
    _client = httpx.AsyncClient(base_url=BACKEND_URL, timeout=30.0)
    yield
    if _client:
        await _client.aclose()


app = FastAPI(title="Synapse Proxy", docs_url=None, redoc_url=None, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
async def proxy(path: str, request: Request) -> Response:
    """Forward all /api/* requests to Java backend, preserving headers and cookies."""
    if _client is None:
        return JSONResponse(
            status_code=503,
            content={"success": False, "message": "Backend unavailable — proxy not initialized"},
        )

    # Forward all headers except host
    headers = {
        k: v for k, v in request.headers.items()
        if k.lower() not in ("host", "content-length")
    }

    body = await request.body()

    try:
        upstream = await _client.request(
            method=request.method,
            url=f"/api/{path}",
            headers=headers,
            content=body,
            params=dict(request.query_params),
        )
    except httpx.ConnectError:
        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "message": "Backend unavailable — Java service is not running on "
                           f"{BACKEND_URL}. Start it with: cd backend && mvn spring-boot:run",
            },
        )
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"success": False, "message": "Backend request timed out"},
        )

    # Build response — forward status, headers, body
    excluded_headers = {"transfer-encoding", "content-encoding"}
    response_headers = {
        k: v for k, v in upstream.headers.items()
        if k.lower() not in excluded_headers
    }

    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        headers=response_headers,
        media_type=upstream.headers.get("content-type"),
    )


if __name__ == "__main__":
    uvicorn.run("proxy:app", host="0.0.0.0", port=PROXY_PORT, reload=False)
