import { useEffect, useMemo, useState } from 'react';
import {
  Package,
  Users,
  ChevronDown,
  ChevronRight,
  Printer,
  CheckCircle2,
  MapPin,
  Calendar,
  ShoppingCart,
  Phone,
  Check,
  Filter,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { GroupBuy, GroupBuySummary, Order } from '@shared/types';

type ViewMode = 'byProduct' | 'byUser';

interface ProductUserItem {
  productId: string;
  productName: string;
  productImage: string;
  unit: string;
  totalQuantity: number;
  totalAmount: number;
  users: {
    userId: string;
    userName: string;
    userPhone: string;
    quantity: number;
    subtotal: number;
  }[];
}

interface UserProductItem {
  userId: string;
  userName: string;
  userPhone: string;
  orderId: string;
  pickupCode: string;
  totalAmount: number;
  totalQuantity: number;
  items: {
    productId: string;
    productName: string;
    productImage: string;
    unit: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }[];
}

export default function Sorting() {
  const [viewMode, setViewMode] = useState<ViewMode>('byProduct');
  const [groupBuys, setGroupBuys] = useState<GroupBuy[]>([]);
  const [selectedGB, setSelectedGB] = useState<string>('');
  const [summary, setSummary] = useState<GroupBuySummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showGBSelect, setShowGBSelect] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const gbs = await apiClient.get<GroupBuy[]>('/group-buys?leaderId=ld1');
        const sortable = gbs.filter(
          (g) => g.status === 'closed' || g.status === 'supplier_shipped' || g.status === 'delivered',
        );
        setGroupBuys(sortable);
        if (sortable.length > 0) {
          setSelectedGB(sortable[0].id);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedGB) return;
    const fetchDetail = async () => {
      try {
        const [sum, ords] = await Promise.all([
          apiClient.get<GroupBuySummary>(`/group-buys/${selectedGB}/summary`),
          apiClient.get<Order[]>(`/orders?groupBuyId=${selectedGB}`),
        ]);
        setSummary(sum);
        setOrders(ords.filter((o) => o.status !== 'cancelled' && o.status !== 'pending_payment'));
      } catch (e) {
        console.error(e);
      }
    };
    fetchDetail();
  }, [selectedGB]);

  const byProduct = useMemo<ProductUserItem[]>(() => {
    const map = new Map<string, ProductUserItem>();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (!map.has(item.productId)) {
          map.set(item.productId, {
            productId: item.productId,
            productName: item.productName,
            productImage: item.productImage,
            unit: item.unit,
            totalQuantity: 0,
            totalAmount: 0,
            users: [],
          });
        }
        const p = map.get(item.productId)!;
        p.totalQuantity += item.quantity;
        p.totalAmount += item.subtotal;
        p.users.push({
          userId: order.userId,
          userName: order.userName,
          userPhone: order.userPhone,
          quantity: item.quantity,
          subtotal: item.subtotal,
        });
      });
    });
    return Array.from(map.values()).sort((a, b) => b.totalQuantity - a.totalQuantity);
  }, [orders]);

  const byUser = useMemo<UserProductItem[]>(() => {
    return orders
      .map((order) => {
        const totalQty = order.items.reduce((s, it) => s + it.quantity, 0);
        return {
          userId: order.userId,
          userName: order.userName,
          userPhone: order.userPhone,
          orderId: order.id,
          pickupCode: order.pickupCode,
          totalAmount: order.totalAmount,
          totalQuantity: totalQty,
          items: order.items.map((it) => ({
            productId: it.productId,
            productName: it.productName,
            productImage: it.productImage,
            unit: it.unit,
            unitPrice: it.unitPrice,
            quantity: it.quantity,
            subtotal: it.subtotal,
          })),
        };
      })
      .sort((a, b) => a.userName.localeCompare(b.userName, 'zh'));
  }, [orders]);

  const currentGB = groupBuys.find((g) => g.id === selectedGB);
  const allDone =
    viewMode === 'byProduct'
      ? byProduct.every((p) => completedItems.has(p.productId))
      : byUser.every((u) => completedItems.has(u.userId));
  const totalProducts = byProduct.length;
  const totalUsers = byUser.length;
  const completedCount =
    viewMode === 'byProduct'
      ? byProduct.filter((p) => completedItems.has(p.productId)).length
      : byUser.filter((u) => completedItems.has(u.userId)).length;

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleComplete = (id: string) => {
    setCompletedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const markAllComplete = () => {
    if (viewMode === 'byProduct') {
      setCompletedItems(new Set(byProduct.map((p) => p.productId)));
    } else {
      setCompletedItems(new Set(byUser.map((u) => u.userId)));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return d;
    }
  };

  return (
    <AdminLayout role="leader" title="订单分拣">
      <div className="space-y-6 print:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 print:hidden">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">订单分拣</h1>
            <p className="text-warm-500 mt-1">按商品或用户快速分拣订单</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl2 border border-warm-200 text-warm-700 hover:bg-warm-50 hover:border-warm-300 transition-all font-medium text-sm"
            >
              <Printer className="w-4 h-4" />
              打印分拣单
            </button>
            <button
              onClick={markAllComplete}
              disabled={allDone}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl2 bg-secondary-500 text-white hover:bg-secondary-600 transition-all font-medium text-sm shadow-soft disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              全部标记完成
            </button>
          </div>
        </div>

        {currentGB && (
          <div className="card p-5 print:shadow-none print:border print:border-warm-200">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="font-bold text-warm-900 text-xl">{currentGB.community}</h2>
                  <span className="badge bg-secondary-100 text-secondary-700">
                    {summary?.orderCount || 0} 单 · {summary?.totalAmount.toFixed(2) || '0.00'} 元
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-warm-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {currentGB.pickupAddress}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    取货：{formatDate(currentGB.pickupTime)}
                  </span>
                </div>
              </div>
              <div className="relative print:hidden">
                <button
                  onClick={() => setShowGBSelect(!showGBSelect)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl2 border border-warm-200 text-warm-700 hover:bg-warm-50 transition-all text-sm font-medium"
                >
                  <Filter className="w-4 h-4" />
                  切换团购
                  <ChevronDown className={`w-4 h-4 transition-transform ${showGBSelect ? 'rotate-180' : ''}`} />
                </button>
                {showGBSelect && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-card border border-warm-100 py-2 z-20 max-h-72 overflow-y-auto scrollbar-thin">
                    {groupBuys.map((gb) => (
                      <button
                        key={gb.id}
                        onClick={() => {
                          setSelectedGB(gb.id);
                          setCompletedItems(new Set());
                          setExpandedItems(new Set());
                          setShowGBSelect(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 hover:bg-warm-50 flex items-center justify-between gap-3 ${
                          gb.id === selectedGB ? 'bg-primary-50 text-primary-700' : 'text-warm-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{gb.community}</p>
                          <p className="text-xs text-warm-400 mt-0.5">截单：{formatDate(gb.deadline)}</p>
                        </div>
                        {gb.id === selectedGB && <Check className="w-4 h-4 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between print:hidden">
          <div className="inline-flex rounded-xl2 bg-warm-100 p-1">
            <button
              onClick={() => setViewMode('byProduct')}
              className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl font-medium text-sm transition-all ${
                viewMode === 'byProduct'
                  ? 'bg-white text-warm-900 shadow-soft'
                  : 'text-warm-500 hover:text-warm-700'
              }`}
            >
              <Package className="w-4 h-4" />
              按商品汇总
            </button>
            <button
              onClick={() => setViewMode('byUser')}
              className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl font-medium text-sm transition-all ${
                viewMode === 'byUser'
                  ? 'bg-white text-warm-900 shadow-soft'
                  : 'text-warm-500 hover:text-warm-700'
              }`}
            >
              <Users className="w-4 h-4" />
              按用户汇总
            </button>
          </div>
          <div className="text-sm text-warm-500">
            进度 <span className="font-bold text-primary-600">{completedCount}</span>
            <span className="mx-1">/</span>
            <span>{viewMode === 'byProduct' ? totalProducts : totalUsers}</span>
          </div>
        </div>

        {loading ? (
          <div className="card p-8">
            <div className="text-center text-warm-400">
              <Package className="w-10 h-10 mx-auto mb-3 animate-pulse" />
              加载中...
            </div>
          </div>
        ) : (
          <>
            {viewMode === 'byProduct' ? (
              <div className="space-y-3">
                {byProduct.length === 0 ? (
                  <div className="card p-12 text-center text-warm-400">
                    <ShoppingCart className="w-14 h-14 mx-auto mb-3 opacity-50" />
                    暂无订单数据
                  </div>
                ) : (
                  byProduct.map((p) => {
                    const expanded = expandedItems.has(p.productId);
                    const done = completedItems.has(p.productId);
                    return (
                      <div
                        key={p.productId}
                        className={`card overflow-hidden transition-all ${
                          done ? 'ring-2 ring-secondary-300 border-secondary-200' : ''
                        }`}
                      >
                        <div
                          className={`flex items-center gap-4 p-4 sm:p-5 cursor-pointer select-none ${
                            done ? 'bg-secondary-50/60' : 'hover:bg-warm-50/60'
                          }`}
                          onClick={() => toggleExpand(p.productId)}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleComplete(p.productId);
                            }}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                              done
                                ? 'bg-secondary-500 border-secondary-500'
                                : 'border-warm-300 hover:border-primary-400'
                            }`}
                          >
                            {done && <Check className="w-4 h-4 text-white" />}
                          </button>
                          <img
                            src={p.productImage}
                            alt={p.productName}
                            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`font-bold text-base sm:text-lg truncate ${done ? 'text-warm-500 line-through' : 'text-warm-900'}`}>
                                {p.productName}
                              </h3>
                              {done && (
                                <span className="badge bg-secondary-100 text-secondary-700">
                                  <CheckCircle2 className="w-3 h-3" />已分拣
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-warm-500">
                              <span>共需 <span className="font-bold text-primary-600">{p.totalQuantity}</span> {p.unit}</span>
                              <span className="hidden sm:inline">¥{p.totalAmount.toFixed(2)}</span>
                              <span className="hidden sm:inline">·</span>
                              <span className="hidden sm:inline">{p.users.length} 位用户</span>
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-5 h-5 text-warm-400 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                          />
                        </div>

                        {expanded && (
                          <div className="border-t border-warm-100 bg-warm-50/40">
                            <div className="divide-y divide-warm-100">
                              {p.users.map((u, idx) => (
                                <div
                                  key={`${u.userId}-${idx}`}
                                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-white"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                      <span className="text-sm font-bold text-primary-600">
                                        {u.userName.charAt(0)}
                                      </span>
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-medium text-sm text-warm-900 truncate">{u.userName}</p>
                                      <p className="text-xs text-warm-500 flex items-center gap-1">
                                        <Phone className="w-3 h-3" />
                                        {u.userPhone}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 flex-shrink-0">
                                    <span className="text-xs text-warm-500">¥{u.subtotal.toFixed(2)}</span>
                                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-white border border-warm-200">
                                      <span className="font-bold text-primary-600 text-lg sm:text-xl">{u.quantity}</span>
                                      <span className="text-xs text-warm-500 ml-1">{p.unit}</span>
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {byUser.length === 0 ? (
                  <div className="card p-12 text-center text-warm-400">
                    <Users className="w-14 h-14 mx-auto mb-3 opacity-50" />
                    暂无订单数据
                  </div>
                ) : (
                  byUser.map((u) => {
                    const expanded = expandedItems.has(u.userId);
                    const done = completedItems.has(u.userId);
                    return (
                      <div
                        key={u.userId}
                        className={`card overflow-hidden transition-all ${
                          done ? 'ring-2 ring-secondary-300 border-secondary-200' : ''
                        }`}
                      >
                        <div
                          className={`flex items-center gap-4 p-4 sm:p-5 cursor-pointer select-none ${
                            done ? 'bg-secondary-50/60' : 'hover:bg-warm-50/60'
                          }`}
                          onClick={() => toggleExpand(u.userId)}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleComplete(u.userId);
                            }}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                              done
                                ? 'bg-secondary-500 border-secondary-500'
                                : 'border-warm-300 hover:border-primary-400'
                            }`}
                          >
                            {done && <Check className="w-4 h-4 text-white" />}
                          </button>
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center flex-shrink-0">
                            <span className="font-bold text-primary-700 text-lg">{u.userName.charAt(0)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`font-bold text-base sm:text-lg ${done ? 'text-warm-500 line-through' : 'text-warm-900'}`}>
                                {u.userName}
                              </h3>
                              <span className="badge bg-primary-50 text-primary-700 font-mono">
                                取货码 {u.pickupCode}
                              </span>
                              {done && (
                                <span className="badge bg-secondary-100 text-secondary-700">
                                  <CheckCircle2 className="w-3 h-3" />已配货
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-warm-500">
                              <span className="flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5" />
                                {u.userPhone}
                              </span>
                              <span>共 <span className="font-bold text-warm-700">{u.totalQuantity}</span> 件</span>
                              <span className="font-bold text-primary-600">¥{u.totalAmount.toFixed(2)}</span>
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-5 h-5 text-warm-400 flex-shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`}
                          />
                        </div>

                        {expanded && (
                          <div className="border-t border-warm-100 bg-warm-50/40">
                            <div className="divide-y divide-warm-100">
                              {u.items.map((it, idx) => (
                                <div
                                  key={idx}
                                  className="px-4 sm:px-5 py-3 flex items-center gap-3 hover:bg-white"
                                >
                                  <img
                                    src={it.productImage}
                                    alt={it.productName}
                                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm text-warm-900 truncate">{it.productName}</p>
                                    <p className="text-xs text-warm-500 mt-0.5">
                                      ¥{it.unitPrice.toFixed(2)}/{it.unit}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-warm-200">
                                      <span className="font-bold text-primary-600">{it.quantity}</span>
                                      <span className="text-xs text-warm-500 ml-1">{it.unit}</span>
                                    </span>
                                    <span className="text-sm font-medium text-warm-700 w-16 text-right">
                                      ¥{it.subtotal.toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
