import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const TOAST_STYLES: Record<
  ToastVariant,
  { iconBg: string; Icon: typeof CheckCircle2 }
> = {
  success: { iconBg: 'bg-forest-500/20 text-fresh-400', Icon: CheckCircle2 },
  error: { iconBg: 'bg-red-500/20 text-red-400', Icon: AlertCircle },
  warning: { iconBg: 'bg-amber-500/20 text-amber-300', Icon: AlertTriangle },
  info: { iconBg: 'bg-sky-500/20 text-sky-300', Icon: Info },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismiss = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-sm z-[70] flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map((toast) => {
          const { iconBg, Icon } = TOAST_STYLES[toast.variant];
          return (
            <div
              key={toast.id}
              role="status"
              className="pointer-events-auto animate-fade-up flex items-center gap-3 bg-navy-900 text-white px-4 py-3.5 rounded-2xl shadow-xl border border-navy-700"
            >
              <div className={`w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm font-medium leading-snug flex-1">{toast.message}</p>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => dismiss(toast.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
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
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
