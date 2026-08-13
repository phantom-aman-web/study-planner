import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, X, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextType {
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((title: string, description?: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, description, type }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

// ── UI Container ──────────────────────────────────────────────────────────────
const ToastContainer: React.FC<{ toasts: ToastMessage[]; removeToast: (id: string) => void }> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  const getColors = () => {
    if (toast.type === 'success') return 'bg-emerald-50 border-emerald-200 text-emerald-800';
    if (toast.type === 'error') return 'bg-rose-50 border-rose-200 text-rose-800';
    return 'bg-blue-50 border-blue-200 text-blue-800';
  };

  const getIcon = () => {
    if (toast.type === 'success') return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    if (toast.type === 'error') return <AlertTriangle className="w-5 h-5 text-rose-500" />;
    return <Info className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-soft-lg animate-fadeIn ${getColors()}`}>
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold">{toast.title}</h4>
        {toast.description && <p className="text-xs mt-0.5 opacity-90 leading-tight">{toast.description}</p>}
      </div>
      <button onClick={onClose} className="flex-shrink-0 p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity hover:bg-black/5">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
