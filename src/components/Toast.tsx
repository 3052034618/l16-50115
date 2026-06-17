import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToastStore, type ToastType, type ToastItem } from '@/store/useToastStore';

const toastStyles: Record<ToastType, { bg: string; icon: React.ReactNode; border: string }> = {
  success: {
    bg: 'bg-green-50 text-green-800',
    border: 'border-green-200',
    icon: <CheckCircle size={20} className="text-green-500 flex-shrink-0" />,
  },
  error: {
    bg: 'bg-red-50 text-red-800',
    border: 'border-red-200',
    icon: <XCircle size={20} className="text-red-500 flex-shrink-0" />,
  },
  warning: {
    bg: 'bg-yellow-50 text-yellow-800',
    border: 'border-yellow-200',
    icon: <AlertTriangle size={20} className="text-yellow-500 flex-shrink-0" />,
  },
  info: {
    bg: 'bg-blue-50 text-blue-800',
    border: 'border-blue-200',
    icon: <Info size={20} className="text-blue-500 flex-shrink-0" />,
  },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const removeToast = useToastStore((s) => s.removeToast);
  const style = toastStyles[toast.type];

  return (
    <div
      className={`flex items-start gap-3 w-80 max-w-[calc(100vw-2rem)] px-4 py-3 rounded-2xl shadow-card border ${style.bg} ${style.border} animate-in slide-in-from-right`}
    >
      {style.icon}
      <div className="flex-1 min-w-0 text-sm font-medium leading-relaxed break-words">
        {toast.message}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="p-0.5 -mr-1 -mt-0.5 rounded-md hover:bg-black/5 transition-colors text-current/60 hover:text-current flex-shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastCard toast={t} />
        </div>
      ))}
    </div>
  );
}
