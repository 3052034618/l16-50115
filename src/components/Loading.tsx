import { cn } from '@/lib/utils';

interface LoadingProps {
  text?: string;
  className?: string;
}

export default function Loading({ text = '加载中...', className }: LoadingProps) {
  return (
    <div className={cn('flex h-full min-h-[200px] flex-col items-center justify-center gap-3', className)}>
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-4 border-warm-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 animate-spin" />
      </div>
      <span className="text-warm-600 text-sm">{text}</span>
    </div>
  );
}
