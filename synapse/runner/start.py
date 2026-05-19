"""
start.py — Synapse orchestrator
Reads config from ../.env and launches:
  1. Java Spring Boot backend (mvn spring-boot:run in ./backend)
  2. React frontend (npm start in ./frontend)
Forwards SIGTERM to both child processes on exit.
"""

import os
import signal
import subprocess
import sys
import time
from pathlib import Path
from dotenv import load_dotenv

# Resolve project root (parent of runner/)
ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"

if not ENV_FILE.exists():
    print(f"[ERROR] .env file not found at {ENV_FILE}")
    print("  Copy .env.example to .env and fill in your values.")
    sys.exit(1)

load_dotenv(ENV_FILE)

BACKEND_PORT  = os.getenv("BACKEND_PORT", "8080")
FRONTEND_PORT = os.getenv("FRONTEND_PORT", "3000")
SPRING_PROFILES_ACTIVE = os.getenv("SPRING_PROFILES_ACTIVE", "dev")

backend_dir  = ROOT / "backend"
frontend_dir = ROOT / "frontend"

processes = []


def shutdown(signum, frame):
    print("\n[INFO] Shutting down all processes...")
    for p in processes:
        try:
            p.terminate()
        except Exception:
            pass
    time.sleep(2)
    for p in processes:
        try:
            p.kill()
        except Exception:
            pass
    sys.exit(0)


signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT,  shutdown)

# --- Start Java backend ---
print(f"[INFO] Starting Java backend on port {BACKEND_PORT}...")
mvn_cmd = "mvn.cmd" if sys.platform == "win32" else "mvn"
java_env = {**os.environ, "SPRING_PROFILES_ACTIVE": SPRING_PROFILES_ACTIVE}
java_proc = subprocess.Popen(
    [mvn_cmd, "spring-boot:run", f"-Dspring-boot.run.jvmArguments=-Dserver.port={BACKEND_PORT}"],
    cwd=str(backend_dir),
    env=java_env,
)
processes.append(java_proc)
print(f"[INFO] Java backend PID: {java_proc.pid}")

# Give backend a head-start
time.sleep(5)

# --- Start React frontend ---
print(f"[INFO] Starting React frontend on port {FRONTEND_PORT}...")
npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
react_env = {**os.environ, "PORT": FRONTEND_PORT, "BROWSER": "none"}
react_proc = subprocess.Popen(
    [npm_cmd, "start"],
    cwd=str(frontend_dir),
    env=react_env,
)
processes.append(react_proc)
print(f"[INFO] React frontend PID: {react_proc.pid}")

print("\n[INFO] All services started. Press Ctrl+C to stop.\n")

# Wait — exit if either process dies
while True:
    for p in processes:
        ret = p.poll()
        if ret is not None:
            print(f"[WARN] Process {p.pid} exited with code {ret}")
            shutdown(None, None)
    time.sleep(3)
