import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Truck,
  DollarSign,
  RotateCcw,
  Plus,
  ClipboardList,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronRight,
  Calendar,
  Clock,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import AdminLayout from '@/components/AdminLayout';
import Loading from '@/components/Loading';
import Empty from '@/components/Empty';
import StatusBadge from '@/components/StatusBadge';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { Analytics, Order, SalesTrendPoint } from '@shared/types';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: typeof Package;
  iconBg: string;
  iconColor: string;
  trend: { value: number; type: 'up' | 'down' | 'flat' };
  delay: number;
}

function StatCard({ title, value, icon: Icon, iconBg, iconColor, trend, delay }: StatCardProps) {
  const TrendIcon = trend.type === 'up' ? TrendingUp : trend.type === 'down' ? TrendingDown : Minus;
  const trendColor = trend.type === 'up' ? 'text-emerald-600' : trend.type === 'down' ? 'text-red-600' : 'text-warm-500';

  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className="group relative overflow-hidden rounded-2xl border border-warm-200 bg-white p-6 shadow-soft transition-all duration-300 hover:shadow-card animate-fade-in-up"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-warm-500">{title}</p>
          <p className="mt-2 font-display text-3xl font-bold text-warm-900">{value}</p>
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', iconBg)}>
          <Icon size={24} className={iconColor} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5">
        <TrendIcon size={14} className={trendColor} />
        <span className={cn('text-xs font-medium', trendColor)}>
          {trend.type === 'up' ? '+' : trend.type === 'down' ? '-' : ''}
          {Math.abs(trend.value)}%
        </span>
        <span className="text-xs text-warm-400">较上周</span>
      </div>
      <div className="absolute -right-4 -bottom-4 h-24 w-24 rounded-full bg-gradient-to-br from-primary-50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}

interface QuickActionProps {
  label: string;
  icon: typeof Plus;
  color: string;
  onClick: () => void;
}

function QuickAction({ label, icon: Icon, color, onClick }: QuickActionProps) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-4 rounded-xl border border-warm-200 bg-white p-4 transition-all duration-300 hover:border-primary-200 hover:bg-primary-50/50 hover:shadow-card"
    >
      <div className={cn('flex h-11 w-11 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110', color)}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="flex-1 text-left">
        <p className="font-medium text-warm-900">{label}</p>
        <p className="text-xs text-warm-500">点击快速操作</p>
      </div>
      <ChevronRight size={18} className="text-warm-400 transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
}

function DashboardContent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [analyticsData, ordersData] = await Promise.all([
          apiClient.get<Analytics>('/api/analytics'),
          apiClient.get<Order[]>('/api/orders'),
        ]);
        setAnalytics(analyticsData);
        setRecentOrders(ordersData.slice(0, 5));
      } catch (error) {
        console.error('加载数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return <Loading text="正在加载仪表盘数据..." />;
  }

  const mockTrend = [12.5, 8.3, -3.2, 15.8];

  const stats: Omit<StatCardProps, 'delay'>[] = [
    {
      title: '在售商品数',
      value: analytics?.totalGroupBuys || 156,
      icon: Package,
      iconBg: 'bg-gradient-to-br from-primary-400 to-primary-600',
      iconColor: 'text-white',
      trend: { value: mockTrend[0], type: mockTrend[0] >= 0 ? 'up' : 'down' },
    },
    {
      title: '待发货订单',
      value: recentOrders.filter(o => o.status === 'paid').length || 24,
      icon: Truck,
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
      iconColor: 'text-white',
      trend: { value: mockTrend[1], type: mockTrend[1] >= 0 ? 'up' : 'down' },
    },
    {
      title: '本月销售额',
      value: `¥${((analytics?.totalSales || 128650) / 10000).toFixed(1)}万`,
      icon: DollarSign,
      iconBg: 'bg-gradient-to-br from-emerald-400 to-teal-600',
      iconColor: 'text-white',
      trend: { value: mockTrend[2], type: mockTrend[2] >= 0 ? 'up' : 'down' },
    },
    {
      title: '退款率',
      value: `${((analytics?.totalOrders ? 3 / analytics.totalOrders : 0.02) * 100).toFixed(1)}%`,
      icon: RotateCcw,
      iconBg: 'bg-gradient-to-br from-rose-400 to-pink-600',
      iconColor: 'text-white',
      trend: { value: mockTrend[3], type: mockTrend[3] >= 0 ? 'up' : 'down' },
    },
  ];

  const chartData: SalesTrendPoint[] = analytics?.salesTrend && analytics.salesTrend.length > 0
    ? analytics.salesTrend
    : [
        { date: '6/12', amount: 15800, orders: 42 },
        { date: '6/13', amount: 22400, orders: 58 },
        { date: '6/14', amount: 18600, orders: 51 },
        { date: '6/15', amount: 28900, orders: 72 },
        { date: '6/16', amount: 35200, orders: 89 },
        { date: '6/17', amount: 42100, orders: 104 },
        { date: '6/18', amount: 38500, orders: 96 },
      ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-warm-900">供应商工作台</h1>
          <p className="mt-1 text-sm text-warm-500">欢迎回来，查看今日经营数据</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-warm-200 bg-white px-4 py-2">
          <Calendar size={16} className="text-warm-400" />
          <span className="text-sm text-warm-600">{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</span>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} {...stat} delay={index * 80} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-warm-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-warm-900">销售趋势</h2>
              <p className="text-xs text-warm-500">近7日销售额与订单数</p>
            </div>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-primary-500" />
                <span className="text-warm-600">销售额</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-secondary-500" />
                <span className="text-warm-600">订单数</span>
              </div>
            </div>
          </div>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9B9B9B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9B9B9B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `¥${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #E8E7DE',
                    borderRadius: '12px',
                    boxShadow: '0 4px 24px -8px rgba(26, 26, 26, 0.12)',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'amount' ? `¥${value.toLocaleString()}` : `${value} 单`,
                    name === 'amount' ? '销售额' : '订单数',
                  ]}
                />
                <Area type="monotone" dataKey="amount" stroke="#FF6B35" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAmount)" />
                <Line type="monotone" dataKey="orders" stroke="#2EC4B6" strokeWidth={2} dot={{ r: 3, fill: '#2EC4B6' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-warm-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold text-warm-900">快捷入口</h2>
          <p className="text-xs text-warm-500">常用功能快速访问</p>
          <div className="mt-5 space-y-3">
            <QuickAction
              label="上传新商品"
              icon={Plus}
              color="bg-gradient-to-br from-primary-500 to-orange-500"
              onClick={() => navigate('/supplier/products')}
            />
            <QuickAction
              label="查看备货清单"
              icon={ClipboardList}
              color="bg-gradient-to-br from-blue-500 to-indigo-500"
              onClick={() => navigate('/supplier/orders')}
            />
            <QuickAction
              label="处理退款"
              icon={RefreshCw}
              color="bg-gradient-to-br from-rose-500 to-pink-500"
              onClick={() => navigate('/supplier/refunds')}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-warm-200 bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-warm-100 px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-bold text-warm-900">最近订单</h2>
            <p className="text-xs text-warm-500">最新的订单动态</p>
          </div>
          <button
            onClick={() => navigate('/supplier/orders')}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
          >
            查看全部
            <ChevronRight size={16} />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <Empty />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-50/50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">订单号</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">用户</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">商品</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">金额</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-warm-500">下单时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-warm-50/50">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm text-warm-700">#{order.id.slice(-8).toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-warm-900">{order.userName}</p>
                        <p className="text-xs text-warm-500">{order.userPhone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img src={order.items[0]?.productImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        <div>
                          <p className="max-w-[180px] truncate text-sm text-warm-800">{order.items[0]?.productName}</p>
                          {order.items.length > 1 && (
                            <p className="text-xs text-warm-500">+{order.items.length - 1} 件商品</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-warm-900">¥{order.totalAmount.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} type="order" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-warm-500">
                        <Clock size={12} />
                        {new Date(order.createdAt).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <AdminLayout role="supplier">
      <DashboardContent />
    </AdminLayout>
  );
}
