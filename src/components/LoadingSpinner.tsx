import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
  text?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  size = 24,
  className = '',
  text,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Loader2 size={size} className="text-primary-500 animate-spin" />
      {text && <span className="text-sm text-warm-500">{text}</span>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-warm-50/80 backdrop-blur-sm z-50">
        {content}
      </div>
    );
  }

  return content;
}
