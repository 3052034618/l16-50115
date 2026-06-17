import type { OrderStatus, GroupBuyStatus, RefundStatus } from './types.ts';

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

export function generatePickupCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function formatMoney(n: number): string {
  return '¥' + n.toFixed(2);
}

export function formatDate(d: string): string {
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateTime(d: string): string {
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function getStatusText(status: any, type: 'order' | 'groupBuy' | 'refund'): string {
  if (type === 'order') {
    const map: Record<OrderStatus, string> = {
      pending_payment: '待支付',
      paid: '已支付',
      picked: '已提货',
      refunding: '退款中',
      refunded: '已退款',
      cancelled: '已取消',
    };
    return map[status as OrderStatus] || status;
  }
  if (type === 'groupBuy') {
    const map: Record<GroupBuyStatus, string> = {
      recruiting: '招募中',
      closed: '截单备货',
      supplier_shipped: '供应商已发货',
      delivered: '已送达自提点',
      completed: '已完成',
      archived: '已归档',
    };
    return map[status as GroupBuyStatus] || status;
  }
  if (type === 'refund') {
    const map: Record<RefundStatus, string> = {
      pending_leader: '待团长审核',
      pending_supplier: '待供应商审核',
      approved: '退款通过',
      rejected: '退款拒绝',
    };
    return map[status as RefundStatus] || status;
  }
  return status;
}

export function getStatusColor(status: any, type: string): string {
  if (type === 'order') {
    const map: Record<string, string> = {
      pending_payment: 'bg-orange-100 text-orange-700',
      paid: 'bg-blue-100 text-blue-700',
      picked: 'bg-green-100 text-green-700',
      refunding: 'bg-yellow-100 text-yellow-700',
      refunded: 'bg-gray-100 text-gray-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }
  if (type === 'groupBuy') {
    const map: Record<string, string> = {
      recruiting: 'bg-green-100 text-green-700',
      closed: 'bg-blue-100 text-blue-700',
      supplier_shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-cyan-100 text-cyan-700',
      completed: 'bg-gray-100 text-gray-700',
      archived: 'bg-gray-100 text-gray-500',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }
  if (type === 'refund') {
    const map: Record<string, string> = {
      pending_leader: 'bg-yellow-100 text-yellow-700',
      pending_supplier: 'bg-orange-100 text-orange-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }
  return 'bg-gray-100 text-gray-700';
}
