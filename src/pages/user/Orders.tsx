import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Package,
  Home as HomeIcon,
  ClipboardList,
  ShoppingCart,
  User,
  Eye,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { api } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@shared/types';
import { formatMoney, formatDateTime, getStatusText, getStatusColor } from '@shared/utils';

type TabKey = 'pending' | 'done' | 'refunding';

const TABS: { key: TabKey; label: string; statuses: OrderStatus[] }[] = [
  { key: 'pending', label: '待取货', statuses: ['paid'] },
  { key: 'done', label: '已完成', statuses: ['picked'] },
  { key: 'refunding', label: '退款中', statuses: ['refunding', 'refunded'] },
];

interface OrderCardProps {
  order: Order;
  tabKey: TabKey;
  onApplyRefund: (orderId: string) => void;
}

function OrderCard({ order, tabKey, onApplyRefund }: OrderCardProps) {
  const [pickupAddress, setPickupAddress] = useState('');

  useEffect(() => {
    if (tabKey === 'pending') {
      api.groupBuys.get(order.groupBuyId).then((gb) => {
        setPickupAddress(gb?.pickupAddress || '');
      }).catch(() => {});
    }
  }, [order.groupBuyId, tabKey]);

  const thumbnails = order.items.slice(0, 4);
  const hasMore = order.items.length > 4;

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-warm-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-warm-50/60 border-b border-warm-100">
        <div className="flex items-center gap-2 min-w-0">
          <Package size={14} className="text-warm-500 flex-shrink-0" />
          <span className="text-xs text-warm-600 truncate">
            {order.groupBuyName || `团购 #${order.groupBuyId}`}
          </span>
        </div>
        <span className={cn('badge text-[10px]', getStatusColor(order.status, 'order'))}>
          {getStatusText(order.status, 'order')}
        </span>
      </div>

      {tabKey === 'pending' && (
        <div className="mx-3 mt-3 p-3 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] opacity-80 mb-0.5">取货码</p>
              <p className="text-3xl font-black tracking-widest tabular-nums font-mono">
                {order.pickupCode}
              </p>
            </div>
            <div className="text-right max-w-[45%]">
              <p className="text-[10px] opacity-80 mb-1 flex items-center justify-end gap-0.5">
                <MapPin size={10} />取货地址
              </p>
              <p className="text-[11px] leading-tight line-clamp-2">
                {pickupAddress || '自提点'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="p-3">
        <div className="flex gap-2 mb-3">
          {thumbnails.map((item, i) => (
            <div
              key={i}
              className="relative w-14 h-14 rounded-xl overflow-hidden bg-warm-50 border border-warm-100 flex-shrink-0"
            >
              <img
                src={item.productImage}
                alt={item.productName}
                className="w-full h-full object-cover"
              />
              {item.quantity > 1 && (
                <span className="absolute bottom-0 right-0 bg-black/60 text-white text-[9px] font-bold px-1 rounded-tl">
                  ×{item.quantity}
                </span>
              )}
            </div>
          ))}
          {hasMore && (
            <div className="w-14 h-14 rounded-xl bg-warm-100 flex items-center justify-center text-warm-500 text-xs font-medium flex-shrink-0 border border-warm-100">
              +{order.items.length - 4}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-warm-500 mb-1">
          <span>{formatDateTime(order.createdAt)}</span>
          <span>共 {order.items.reduce((s, i) => s + i.quantity, 0)} 件商品</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-warm-50">
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-warm-500">实付</span>
            <span className="text-xl font-black text-primary-500">
              {formatMoney(order.totalAmount)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-xl border border-warm-200 text-xs font-medium text-warm-600 hover:bg-warm-50 transition-colors flex items-center gap-1">
              <Eye size={12} />详情
            </button>
            {(tabKey === 'pending' || tabKey === 'done') && (
              <button
                onClick={() => onApplyRefund(order.id)}
                className="px-3 py-1.5 rounded-xl border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                申请退款
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  const navigate = useNavigate();
  const { groupId = 'gb1' } = useParams<{ groupId?: string }>();
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = useAppStore((s) => s.currentUser);
  const userOrders = useAppStore((s) => s.userOrders);
  const setUserOrdersStore = useAppStore((s) => s.setUserOrders);
  const getCartTotalCount = useAppStore((s) => s.getCartTotalCount);
  const cartCount = getCartTotalCount();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (userOrders.length > 0) {
          setOrders(userOrders);
        } else if (currentUser) {
          const data = await api.orders.list(currentUser.id);
          setOrders(data);
          setUserOrdersStore(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser, userOrders, setUserOrdersStore]);

  const filteredOrders = useMemo(() => {
    const tab = TABS.find((t) => t.key === activeTab);
    if (!tab) return orders;
    return orders.filter((o) => tab.statuses.includes(o.status));
  }, [orders, activeTab]);

  const handleApplyRefund = (orderId: string) => {
    navigate(`/u/refund/${orderId}`);
  };

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-[430px] mx-auto bg-white min-h-screen shadow-xl relative pb-20">
        <div className="sticky top-0 z-30 bg-white">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-warm-100">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full bg-warm-100 flex items-center justify-center text-warm-700 hover:bg-warm-200 active:scale-95 transition-all"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-lg font-bold text-warm-900">我的订单</h1>
          </div>

          <div className="grid grid-cols-3 border-b border-warm-100">
            {TABS.map((tab) => {
              const count = orders.filter((o) => tab.statuses.includes(o.status)).length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'relative py-3 text-sm font-medium transition-colors',
                    activeTab === tab.key ? 'text-primary-500' : 'text-warm-500',
                  )}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={cn(
                      'ml-1 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold',
                      activeTab === tab.key ? 'bg-primary-500 text-white' : 'bg-warm-200 text-warm-600',
                    )}>
                      {count}
                    </span>
                  )}
                  {activeTab === tab.key && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-warm-100 overflow-hidden animate-pulse">
                  <div className="h-10 bg-warm-50" />
                  <div className="p-3 space-y-3">
                    <div className="flex gap-2">
                      {Array.from({ length: 4 }).map((_, j) => (
                        <div key={j} className="w-14 h-14 rounded-xl bg-warm-100" />
                      ))}
                    </div>
                    <div className="h-4 bg-warm-100 rounded w-1/2" />
                    <div className="h-6 bg-warm-100 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-28 px-6">
              <div className="w-24 h-24 rounded-full bg-warm-100 flex items-center justify-center mb-4">
                <Package size={40} className="text-warm-300" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-bold text-warm-700 mb-1">
                {activeTab === 'pending' && '暂无待取货订单'}
                {activeTab === 'done' && '暂无已完成订单'}
                {activeTab === 'refunding' && '暂无退款相关订单'}
              </h3>
              <p className="text-sm text-warm-500 text-center mb-5">
                {activeTab === 'pending'
                  ? '去首页挑选新鲜好物吧～'
                  : '完成团购后订单会出现在这里'}
              </p>
              <button
                onClick={() => navigate(`/u/${groupId}`)}
                className="px-6 py-2.5 bg-primary-500 text-white font-medium rounded-xl shadow-soft hover:bg-primary-600 active:scale-95 transition-all text-sm"
              >
                去逛逛
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  tabKey={activeTab}
                  onApplyRefund={handleApplyRefund}
                />
              ))}
            </div>
          )}
        </div>

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-warm-100 z-30">
          <div className="grid grid-cols-4 py-2">
            {[
              { icon: HomeIcon, label: '首页', active: false, path: `/u/${groupId}` },
              { icon: ClipboardList, label: '订单', active: true, path: '/u/orders' },
              { icon: User, label: '我的', active: false, path: '/u/orders' },
            ].map((it, i) => (
              <button
                key={i}
                onClick={() => navigate(it.path)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1 transition-colors',
                  it.active ? 'text-primary-500' : 'text-warm-500',
                )}
              >
                <it.icon size={20} strokeWidth={it.active ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{it.label}</span>
              </button>
            ))}
            <button
              onClick={() => navigate('/u/cart')}
              className="flex flex-col items-center gap-0.5 py-1 text-warm-500 relative"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 left-1/2 translate-x-2 min-w-[14px] h-[14px] px-0.5 bg-primary-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
              <span className="text-[10px] font-medium">购物车</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
