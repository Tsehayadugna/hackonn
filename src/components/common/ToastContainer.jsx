import React from 'react';
import { useHackathon } from '../../context/HackathonContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useHackathon();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            className={`
              pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-warm-lg bg-white transition-all duration-300
              ${isSuccess ? 'border-l-4 border-l-emerald-500 border-t-border-subtle border-r-border-subtle border-b-border-subtle' : ''}
              ${isWarning ? 'border-l-4 border-l-amber-500 border-t-border-subtle border-r-border-subtle border-b-border-subtle' : ''}
              ${isInfo ? 'border-l-4 border-l-brand-500 border-t-border-subtle border-r-border-subtle border-b-border-subtle' : ''}
            `}
          >
            <div className="shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              {isWarning && <AlertCircle className="w-5 h-5 text-amber-500" />}
              {isInfo && <Info className="w-5 h-5 text-brand-500" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-ink-primary">{toast.title}</h4>
              {toast.message && <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">{toast.message}</p>}
            </div>
            <button onClick={() => removeToast(toast.id)} className="shrink-0 text-ink-muted hover:text-ink-primary p-0.5 rounded transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
