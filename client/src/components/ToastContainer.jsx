import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-900',
    icon: Info,
    iconColor: 'text-indigo-600',
  },
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2 sm:right-auto sm:w-full sm:max-w-sm lg:left-[17rem]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const config = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all ${config.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`} />
            <p className="flex-1 text-sm font-medium leading-snug text-slate-800">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
