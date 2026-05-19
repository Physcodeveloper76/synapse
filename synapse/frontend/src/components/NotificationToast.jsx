import React, { useEffect, useState } from 'react';

let toastId = 0;
let globalAddToast = null;

export function addToast(message, type = 'info') {
  if (globalAddToast) globalAddToast({ id: ++toastId, message, type });
}

const TYPE_STYLES = {
  success: 'border-green-500/40 bg-green-500/10 text-green-300',
  error:   'border-red-500/40 bg-red-500/10 text-red-300',
  info:    'border-brand-500/40 bg-brand-500/10 text-brand-300',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
};

const TYPE_ICONS = {
  success: '✓',
  error:   '✕',
  info:    'ℹ',
  warning: '⚠',
};

function Toast({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-md
                    animate-slide-in-right ${TYPE_STYLES[toast.type]}`}
         style={{ minWidth: '280px', maxWidth: '400px' }}>
      <span className="font-bold text-base mt-0.5 flex-shrink-0">{TYPE_ICONS[toast.type]}</span>
      <p className="text-sm flex-1">{toast.message}</p>
      <button onClick={() => onRemove(toast.id)}
              className="ml-2 opacity-60 hover:opacity-100 transition-opacity flex-shrink-0">✕</button>
    </div>
  );
}

export default function NotificationToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    globalAddToast = (toast) => setToasts((prev) => [...prev, toast]);
    return () => { globalAddToast = null; };
  }, []);

  const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast toast={t} onRemove={remove} />
        </div>
      ))}
    </div>
  );
}
