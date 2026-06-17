import { getStatusText, getStatusColor } from '@shared/utils';

interface StatusBadgeProps {
  status: string;
  type: 'order' | 'groupBuy' | 'refund';
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const text = getStatusText(status, type);
  const color = getStatusColor(status, type);

  return <span className={`badge ${color}`}>{text}</span>;
}

export default StatusBadge;
