import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react';

const ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertCircle,
};

const BG = {
  success: 'border-green-600 bg-green-950/95',
  error: 'border-red-600 bg-red-950/95',
  info: 'border-blue-600 bg-blue-950/95',
  warning: 'border-yellow-600 bg-yellow-950/95',
};

const ICON_COLOR = {
  success: 'text-green-400',
  error: 'text-red-400',
  info: 'text-blue-400',
  warning: 'text-yellow-400',
};

export function Toast({ toasts, removeToast }) {
  if (!toasts.length) return null;
  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(onRemove, toast.duration || 3500);
    return () => clearTimeout(timer);
  }, []);

  const IconComp = ICONS[toast.type] || ICONS.info;
  const iconColor = ICON_COLOR[toast.type] || ICON_COLOR.info;
  const bg = BG[toast.type] || BG.info;

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm animate-slide-in ${bg}`}
      role="alert"
    >
      <IconComp className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-white font-semibold text-sm mb-0.5">{toast.title}</p>
        )}
        <p className="text-gray-300 text-sm leading-snug">{toast.message}</p>
      </div>
      <button
        onClick={onRemove}
        className="shrink-0 text-gray-400 hover:text-white transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState([]);

  function addToast(opts) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...opts, id }]);
  }

  function removeToast(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  return { toasts, addToast, removeToast };
}
