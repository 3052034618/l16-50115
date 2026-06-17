import { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Package,
  QrCode,
  Wallet,
  MapPin,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  ChevronRight,
  Bell,
  CheckCircle2,
  Truck,
  Phone,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { GroupBuy, Order } from '@shared/types';
import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  activeGroupBuys: number;
  pendingSorting: number;
  pendingVerification: number;
  monthlyCommission: number;
}

const mockStats: DashboardStats = {
  activeGroupBuys: 2,
  pendingSorting: 1,
  pendingVerification: 23,
  monthlyCommission: 1286.5,
};

const mockTodos = [
  { id: 1, type: 'sort', title: '分拣：阳光花园-6月17日团购', count: 24, priority: 'high' as const },
  { id: 2, type: 'notify', title: '通知取货：阳光花园-6月15日团购', count: 18, priority: 'high' as const },
  { id: 3, type: 'refund', title: '审核退款申请：张阿姨-丹东草莓', count: 1, priority: 'medium' as const },
  { id: 4, type: 'settle', title: '确认结算：5月第3周佣金 ¥862.30', count: 1, priority: 'low' as const },
];

function formatDeadline(deadline: string): { text: string; urgent: boolean } {
  const diff = new Date(deadline).getTime() - Date.now();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (diff <= 0) return { text: '已截单', urgent: true };
  if (hours < 24) return { text: `${hours}小时后截单`, urgent: hours < 6 };
  return { text: `${days}天${hours % 24}小时后截单`, urgent: days < 2 };
}

function getOrderStats(groupBuyId: string, orders: Order[]) {
  const gbOrders = orders.filter((o) => o.groupBuyId === groupBuyId && o.status !== 'cancelled' && o.status !== 'pending_payment');
  const orderCount = gbOrders.length;
  const totalAmount = gbOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  return { orderCount, totalAmount };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [groupBuys, setGroupBuys] = useState<GroupBuy[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [todos] = useState(mockTodos);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gbData, orderData] = await Promise.all([
          apiClient.get<GroupBuy[]>('/group-buys?leaderId=ld1&status=recruiting'),
          apiClient.get<Order[]>('/orders?status=paid'),
        ]);
        setGroupBuys(gbData);
        setOrders(orderData);
      } catch (e) {
        console.error('Failed to fetch dashboard data', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    {
      key: 'active',
      label: '进行中团购',
      value: stats.activeGroupBuys,
      icon: ShoppingBag,
      color: 'from-primary-400 to-primary-600',
      bg: 'bg-primary-50',
      text: 'text-primary-600',
      onClick: () => navigate('/leader/group-buys'),
    },
    {
      key: 'sorting',
      label: '今日待分拣',
      value: stats.pendingSorting,
      icon: Package,
      color: 'from-secondary-400 to-secondary-600',
      bg: 'bg-secondary-50',
      text: 'text-secondary-600',
      onClick: () => navigate('/leader/sorting'),
    },
    {
      key: 'verify',
      label: '待核销订单',
      value: stats.pendingVerification,
      icon: QrCode,
      color: 'from-blue-400 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      onClick: () => navigate('/leader/verify'),
    },
    {
      key: 'commission',
      label: '本月佣金',
      value: `¥${stats.monthlyCommission.toFixed(2)}`,
      icon: Wallet,
      color: 'from-amber-400 to-amber-600',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      onClick: () => navigate('/leader/finance'),
    },
  ];

  const todoIcons = {
    sort: Package,
    notify: Bell,
    refund: RotateLeftIcon,
    settle: Wallet,
  };

  const todoColors = {
    high: 'border-l-red-500 bg-red-50/50',
    medium: 'border-l-amber-500 bg-amber-50/50',
    low: 'border-l-warm-300',
  };

  return (
    <AdminLayout role="leader" title="团长仪表盘">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">团长仪表盘</h1>
            <p className="text-warm-500 mt-1">欢迎回来，王团长！今天也是充满收获的一天 ✨</p>
          </div>
          <button
            onClick={() => navigate('/leader/group-buys')}
            className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4" />
            创建新团购
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.key}
                onClick={card.onClick}
                className="stat-card bg-white border-warm-100 hover:border-primary-200 hover:shadow-hover hover:-translate-y-1 text-left"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-warm-500">{card.label}</p>
                    <p className={`text-2xl sm:text-3xl font-bold mt-2 ${card.text}`}>{card.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center`}>
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-soft`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-4 text-xs text-warm-400 group">
                  <TrendingUp className="w-3 h-3 text-secondary-500" />
                  <span>较上周 +12.5%</span>
                  <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-warm-900">进行中团购</h2>
                <p className="text-sm text-warm-500 mt-0.5">正在招募的团购活动</p>
              </div>
              <button
                onClick={() => navigate('/leader/group-buys')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
              >
                查看全部 <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-32 bg-warm-100 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : groupBuys.length === 0 ? (
              <div className="text-center py-12 text-warm-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无进行中的团购</p>
              </div>
            ) : (
              <div className="space-y-4">
                {groupBuys.map((gb) => {
                  const deadline = formatDeadline(gb.deadline);
                  const { orderCount, totalAmount } = getOrderStats(gb.id, orders);
                  const estimatedCommission = totalAmount * gb.commissionRate;
                  return (
                    <div
                      key={gb.id}
                      className="group relative overflow-hidden rounded-2xl border border-warm-100 p-5 hover:border-primary-200 hover:shadow-hover transition-all duration-300 cursor-pointer"
                      onClick={() => navigate('/leader/sorting')}
                    >
                      {deadline.urgent && (
                        <div className="absolute top-0 right-0 w-24 h-24">
                          <div className="absolute top-3 right-3 rotate-45 translate-x-6 -translate-y-2 bg-red-500 text-white text-xs font-bold px-8 py-1 shadow-soft">
                            紧急
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-6 h-6 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-warm-900 truncate">{gb.community}</h3>
                            <span className={`badge ${deadline.urgent ? 'bg-red-100 text-red-700' : 'bg-warm-100 text-warm-600'}`}>
                              <Clock className="w-3 h-3" />
                              {deadline.text}
                            </span>
                          </div>
                          <p className="text-sm text-warm-500 mt-1 line-clamp-1">{gb.pickupAddress}</p>

                          <div className="grid grid-cols-3 gap-4 mt-4">
                            <div className="text-center p-3 rounded-xl bg-warm-50">
                              <div className="flex items-center justify-center gap-1 text-warm-500 text-xs mb-1">
                                <Users className="w-3 h-3" />
                                已下单
                              </div>
                              <p className="font-bold text-warm-900 text-lg">{orderCount}<span className="text-xs font-normal text-warm-500 ml-0.5">人</span></p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-warm-50">
                              <div className="flex items-center justify-center gap-1 text-warm-500 text-xs mb-1">
                                <DollarSign className="w-3 h-3" />
                                已收金额
                              </div>
                              <p className="font-bold text-primary-600 text-lg">¥{totalAmount.toFixed(2)}</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-gradient-to-br from-secondary-50 to-secondary-100">
                              <div className="flex items-center justify-center gap-1 text-secondary-600 text-xs mb-1">
                                <Wallet className="w-3 h-3" />
                                预计佣金
                              </div>
                              <p className="font-bold text-secondary-700 text-lg">¥{estimatedCommission.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-warm-900">今日待办</h2>
                <p className="text-sm text-warm-500 mt-0.5">{todos.filter(t => t.priority === 'high').length} 项紧急任务</p>
              </div>
              <span className="badge bg-primary-100 text-primary-700">
                {todos.length} 项
              </span>
            </div>

            <div className="space-y-3">
              {todos.map((todo, idx) => {
                const Icon = todoIcons[todo.type as keyof typeof todoIcons] || CheckCircle2;
                return (
                  <div
                    key={todo.id}
                    className={`group border-l-4 ${todoColors[todo.priority]} rounded-xl p-4 hover:shadow-soft transition-all cursor-pointer`}
                    style={{ animationDelay: `${idx * 80}ms` }}
                    onClick={() => {
                      if (todo.type === 'sort') navigate('/leader/sorting');
                      else if (todo.type === 'refund') navigate('/leader/refunds');
                      else if (todo.type === 'settle') navigate('/leader/finance');
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-warm-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                        <Icon className="w-4 h-4 text-warm-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-warm-900 text-sm leading-snug">{todo.title}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-warm-500">
                          <span className="inline-flex items-center gap-1">
                            <Truck className="w-3 h-3" />
                            {todo.count} 单
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-warm-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="divider" />

            <div className="card-soft p-4 bg-gradient-to-br from-primary-50 to-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-warm-900 text-sm">需要帮助？</p>
                  <p className="text-xs text-warm-500">联系平台客服</p>
                </div>
              </div>
              <button className="w-full btn-secondary text-sm py-2">
                拨打客服热线 400-888-0000
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function RotateLeftIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}
