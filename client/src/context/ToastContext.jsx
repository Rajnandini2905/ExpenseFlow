import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: { Icon: CheckCircle2, color: '#059669' },
  error: { Icon: AlertCircle, color: '#dc2626' },
  warning: { Icon: AlertTriangle, color: '#d97706' },
  info: { Icon: Info, color: '#2563eb' },
};

let toastSeq = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = toastSeq++;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        window.setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const value = useMemo(
    () => ({
      showToast,
      success: (msg, duration) => showToast(msg, 'success', duration),
      error: (msg, duration) => showToast(msg, 'error', duration),
      warning: (msg, duration) => showToast(msg, 'warning', duration),
      info: (msg, duration) => showToast(msg, 'info', duration),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="ef-toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map(({ id, message, type }) => {
          const { Icon, color } = ICONS[type] || ICONS.info;
          return (
            <div key={id} className={`ef-toast ef-toast-${type}`} role="status">
              <Icon size={18} style={{ color, marginTop: 2, flexShrink: 0 }} />
              <div className="flex-grow-1 small fw-medium text-navy">{message}</div>
              <button
                type="button"
                className="btn btn-sm p-0 border-0 text-ef-muted"
                onClick={() => removeToast(id)}
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
