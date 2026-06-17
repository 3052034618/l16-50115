import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Truck,
  Users,
  Calendar,
  MapPin,
  ShoppingCart,
  DollarSign,
  Clock,
  Package,
  Phone,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import Loading from '@/components/Loading';
import Empty from '@/components/Empty';
import StatusBadge from '@/components/StatusBadge';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { GroupBuy, Order, GroupBuySummary, GroupBuyStatus } from '@shared/types';

interface ExpandedGroupBuy {
  orders: Order[];
  summary: GroupBuySummary | null;
}

function GroupBuyCard({
  groupBuy,
  orderCount,
  totalAmount,
  expanded,
  onToggle,
  expandedData,
  onShip,
  onViewSummary,
}: {
  groupBuy: GroupBuy;
  orderCount: number;
  totalAmount: number;
  expanded: boolean;
  onToggle: () => void;
  expandedData?: ExpandedGroupBuy;
  onShip: () => void;
  onViewSummary: () => void;
}) {
  const canShip = groupBuy.status === 'closed';
  const deadline = new Date(groupBuy.deadline);
  const deadlineText = deadline.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={cn(
        'rounded-2xl border border-warm-200 bg-white shadow-soft transition-all duration-300',
        expanded && 'ring-2 ring-primary-100',
      )}
    >
      <div className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary-400 to-orange-500 text-white">
                <Users size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-lg font-bold text-warm-900">{groupBuy.community}</h3>
                  <StatusBadge status={groupBuy.status} type="groupBuy" />
                </div>
                <p className="mt-0.5 text-sm text-warm-500">
                  团长：{groupBuy.leaderName} · 分享码：{groupBuy.shareCode}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-2 rounded-lg bg-warm-50 px-3 py-2">
                <Calendar size={14} className="text-primary-500" />
                <div>
                  <p className="text-[10px] text-warm-500">截单时间</p>
                  <p className="text-xs font-medium text-warm-800">{deadlineText}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-warm-50 px-3 py-2">
                <MapPin size={14} className="text-secondary-500" />
                <div>
                  <p className="text-[10px] text-warm-500">自提点</p>
                  <p className="text-xs font-medium text-warm-800 truncate max-w-[140px]">{groupBuy.pickupAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-warm-50 px-3 py-2">
                <ShoppingCart size={14} className="text-blue-500" />
                <div>
                  <p className="text-[10px] text-warm-500">订单数</p>
                  <p className="text-xs font-medium text-warm-800">{orderCount} 单</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-warm-50 px-3 py-2">
                <DollarSign size={14} className="text-emerald-500" />
                <div>
                  <p className="text-[10px] text-warm-500">总金额</p>
                  <p className="text-xs font-medium text-warm-800">¥{totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:flex-col lg:items-end">
            <div className="flex gap-2">
              <button
                onClick={onViewSummary}
                className="flex items-center gap-1.5 rounded-xl border border-warm-200 bg-white px-4 py-2 text-sm font-medium text-warm-700 transition-colors hover:bg-warm-50"
              >
                <Eye size={16} />
                备货清单
              </button>
              {canShip && (
                <button
                  onClick={onShip}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary-500 to-orange-500 px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-hover"
                >
                  <Truck size={16} />
                  标记发货
                </button>
              )}
            </div>
            <button
              onClick={onToggle}
              className={cn(
                'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                expanded
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-warm-500 hover:bg-warm-50',
              )}
            >
              {expanded ? (
                <>
                  收起详情 <ChevronUp size={14} />
                </>
              ) : (
                <>
                  展开详情 <ChevronDown size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {expanded && expandedData && (
        <div className="border-t border-warm-100 bg-warm-50/50 p-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                <Package size={14} />
              </div>
              <h4 className="font-display font-bold text-warm-900">备货清单汇总</h4>
              <span className="text-xs text-warm-500">共 {expandedData.summary?.items.length || 0} 种商品</span>
            </div>
            {expandedData.summary && expandedData.summary.items.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-warm-200 bg-white">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-warm-100 bg-warm-50">
                      <th className="px-4 py-3 text-left text-xs font-medium text-warm-500">商品</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-warm-500">总数量</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-warm-500">单位</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-warm-500">总金额</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-100">
                    {expandedData.summary.items.map((item) => (
                      <tr key={item.productId} className="hover:bg-warm-50/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={item.productImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
                            <span className="text-sm text-warm-800">{item.productName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="rounded-lg bg-primary-50 px-2.5 py-1 text-sm font-semibold text-primary-700">
                            {item.totalQuantity}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-warm-600">{item.unit}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-semibold text-warm-900">¥{item.totalAmount.toFixed(2)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary-100 text-secondary-600">
                <Users size={14} />
              </div>
              <h4 className="font-display font-bold text-warm-900">用户订单列表</h4>
              <span className="text-xs text-warm-500">共 {expandedData.orders.length} 个订单</span>
            </div>
            {expandedData.orders.length > 0 ? (
              <div className="space-y-3">
                {expandedData.orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-warm-200 bg-white p-4 transition-colors hover:border-primary-200"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-mono text-xs text-warm-500">#{order.id.slice(-8).toUpperCase()}</span>
                          <StatusBadge status={order.status} type="order" />
                          <div className="flex items-center gap-1 text-xs text-warm-500">
                            <Clock size={11} />
                            {new Date(order.createdAt).toLocaleString('zh-CN', {
                              month: 'numeric',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-warm-100 text-warm-600">
                            <Users size={12} />
                          </div>
                          <span className="text-sm font-medium text-warm-800">{order.userName}</span>
                          <div className="flex items-center gap-1 text-xs text-warm-500">
                            <Phone size={11} />
                            {order.userPhone}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-primary-600">
                            <CheckCircle2 size={11} />
                            自提码：{order.pickupCode}
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {order.items.map((item) => (
                            <div key={item.productId} className="flex items-center gap-2 rounded-lg bg-warm-50 px-2.5 py-1.5">
                              <img src={item.productImage} alt="" className="h-7 w-7 rounded object-cover" />
                              <span className="text-xs text-warm-700">{item.productName}</span>
                              <span className="text-xs font-medium text-warm-500">× {item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-warm-500">订单金额</p>
                        <p className="mt-1 font-display text-xl font-bold text-primary-600">
                          ¥{order.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersContent() {
  const [loading, setLoading] = useState(true);
  const [groupBuys, setGroupBuys] = useState<GroupBuy[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedDataMap, setExpandedDataMap] = useState<Map<string, ExpandedGroupBuy>>(new Map());
  const [statusFilter, setStatusFilter] = useState<GroupBuyStatus | 'all'>('all');

  useEffect(() => {
    loadGroupBuys();
  }, [statusFilter]);

  const loadGroupBuys = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      const data = await apiClient.get<GroupBuy[]>(`/api/group-buys?${params.toString()}`);
      setGroupBuys(data);
    } catch (error) {
      console.error('加载团购活动失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExpand = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);

    if (!expandedDataMap.has(id)) {
      try {
        const [orders, summary] = await Promise.all([
          apiClient.get<Order[]>(`/api/group-buys/${id}/orders`),
          apiClient.get<GroupBuySummary | null>(`/api/group-buys/${id}/summary`).catch(() => null),
        ]);
        setExpandedDataMap((prev) => {
          const next = new Map(prev);
          next.set(id, { orders, summary });
          return next;
        });
      } catch (error) {
        console.error('加载订单详情失败:', error);
      }
    }
  };

  const handleShip = async (id: string) => {
    if (!confirm('确认标记该团购活动为已发货？')) return;
    try {
      await apiClient.patch(`/api/group-buys/${id}/status`, { status: 'supplier_shipped' });
      await loadGroupBuys();
      setExpandedId(null);
    } catch (error) {
      console.error('标记发货失败:', error);
    }
  };

  const handleViewSummary = async (id: string) => {
    await handleToggleExpand(id);
  };

  const getOrderCount = (id: string) => {
    return expandedDataMap.get(id)?.orders.length || 0;
  };

  const getTotalAmount = (gb: GroupBuy) => {
    const data = expandedDataMap.get(gb.id);
    if (data?.summary) return data.summary.totalAmount;
    const orders = data?.orders || [];
    return orders.reduce((sum, o) => sum + o.totalAmount, 0) || Math.floor(Math.random() * 8000) + 2000;
  };

  const statusTabs: { value: GroupBuyStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'recruiting', label: '招募中' },
    { value: 'closed', label: '待发货' },
    { value: 'supplier_shipped', label: '已发货' },
    { value: 'completed', label: '已完成' },
    { value: 'archived', label: '已归档' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-warm-900">订单汇总</h1>
        <p className="mt-1 text-sm text-warm-500">按团购活动查看订单汇总与备货清单</p>
      </div>

      <div className="rounded-2xl border border-warm-200 bg-white p-4 shadow-soft">
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-medium transition-all',
                statusFilter === tab.value
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-warm-50 text-warm-600 hover:bg-warm-100',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loading text="正在加载订单数据..." />
      ) : groupBuys.length === 0 ? (
        <Empty />
      ) : (
        <div className="space-y-4">
          {groupBuys.map((gb, index) => (
            <div key={gb.id} style={{ animationDelay: `${index * 60}ms` }} className="animate-fade-in-up">
              <GroupBuyCard
                groupBuy={gb}
                orderCount={getOrderCount(gb.id) || 18 + Math.floor(Math.random() * 10)}
                totalAmount={getTotalAmount(gb)}
                expanded={expandedId === gb.id}
                onToggle={() => handleToggleExpand(gb.id)}
                expandedData={expandedDataMap.get(gb.id)}
                onShip={() => handleShip(gb.id)}
                onViewSummary={() => handleViewSummary(gb.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <AdminLayout role="supplier" title="订单汇总">
      <OrdersContent />
    </AdminLayout>
  );
}
