import { X, AlertTriangle } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger' | 'success';
  icon?: React.ReactNode;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = '确认操作',
  message = '确定要执行此操作吗？',
  confirmText = '确认',
  cancelText = '取消',
  confirmVariant = 'primary',
  icon,
}: ConfirmModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const confirmBtnClass =
    confirmVariant === 'danger'
      ? 'bg-red-500 hover:bg-red-600 active:bg-red-700 shadow-soft'
      : confirmVariant === 'success'
      ? 'bg-secondary-500 hover:bg-secondary-600 active:bg-secondary-700 shadow-soft'
      : 'bg-primary-500 hover:bg-primary-600 active:bg-primary-700 shadow-soft';

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/40 backdrop-blur-sm animate-in fade-in"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="w-full max-w-sm bg-white rounded-3xl shadow-card border border-warm-100 overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-warm-100 text-warm-400 hover:text-warm-600 transition-colors relative float-right -mb-10"
        >
          <X size={18} />
        </button>

        <div className="p-6 pt-8">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                confirmVariant === 'danger'
                  ? 'bg-red-50 text-red-500'
                  : confirmVariant === 'success'
                  ? 'bg-secondary-50 text-secondary-600'
                  : 'bg-primary-50 text-primary-500'
              }`}
            >
              {icon || <AlertTriangle size={24} />}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-warm-900 mb-1">{title}</h3>
              <p className="text-sm text-warm-600 leading-relaxed">{message}</p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl2 bg-warm-100 text-warm-700 font-medium hover:bg-warm-200 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`flex-1 px-4 py-2.5 rounded-xl2 text-white font-medium transition-all ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
