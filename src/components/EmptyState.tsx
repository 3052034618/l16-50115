import { Package } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title = '暂无数据',
  description = '这里还没有内容，快来添加一些吧',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-20 h-20 rounded-3xl bg-warm-100 flex items-center justify-center text-warm-400 mb-5">
        {icon || <Package size={36} strokeWidth={1.5} />}
      </div>
      <h3 className="text-lg font-semibold text-warm-800 mb-2">{title}</h3>
      <p className="text-sm text-warm-500 mb-6 max-w-sm">{description}</p>
      {action}
    </div>
  );
}
