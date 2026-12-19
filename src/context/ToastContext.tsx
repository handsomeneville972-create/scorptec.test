import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AlertCircle, Check, Info } from 'lucide-react';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastValue {
  notify: (message: string, tone?: Toast['tone']) => void;
}

const ToastContext = createContext<ToastValue>({ notify: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite" role="status">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rise pointer-events-auto flex max-w-md items-start gap-2 rounded-lg px-4 py-3 text-[13px] font-semibold shadow-2xl ${
              t.tone === 'error' ? 'bg-flash text-white' : 'bg-night text-white ring-1 ring-gold/50'
            }`}
          >
            {t.tone === 'error' ? (
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
            ) : t.tone === 'info' ? (
              <Info size={16} className="mt-0.5 shrink-0 text-gold-bright" />
            ) : (
              <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-gold-bright" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
