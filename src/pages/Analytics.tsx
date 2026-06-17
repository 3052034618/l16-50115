import { useState, useEffect, type ComponentType } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Calendar,
  Sparkles,
  ArrowLeft,
  History,
  BarChart3,
  PieChart as PieIcon,
  type LucideIcon,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { api } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type {
  Analytics as AnalyticsData,
  CategoryStat,
  TopProduct,
  SalesTrendPoint,
  GroupBuy,
} from '@shared/types';
import { formatMoney, formatDate } from '@shared/utils';
import { useNavigate } from 'react-router-dom';

const CATEGORY_COLORS: Record<string, string> = {
  生鲜水果: '#FF6B35',
  蔬菜蛋品: '#2EC4B6',
  肉禽水产: '#F59E0B',
  粮油调味: '#8B5CF6',
  日用百货: '#3B82F6',
  零食饮料: '#EC4899',
};

function getCategoryColor(cat: string) {
  return CATEGORY_COLORS[cat] || '#94A3B8';
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  color: { bg: string; icon: string; blur: string };
  delay?: number;
}

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }: StatCardProps) {
  return (
    <div
      className={cn(
        'stat-card bg-white border-warm-100 hover:shadow-card hover:-translate-y-1',
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center',
            color.bg,
          )}
        >
          <Icon size={20} className={color.icon} />
        </div>
      </div>
      <p className="text-sm text-warm-500 mb-0.5">{label}</p>
      <p className="text-2xl font-black text-warm-900 tabular-nums">{value}</p>
      {sub && (
        <p className="text-xs text-warm-400 mt-0.5">{sub}</p>
      )}
      <div
        className={cn(
          'absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-10 blur-2xl',
          color.blur,
        )}
      />
    </div>
  );
}

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  desc?: string;
}

function SectionHeader({ icon: Icon, title, desc }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-8 h-8 rounded-xl bg-primary-50 flex items-center justify-center">
        <Icon size={16} className="text-primary-500" />
      </div>
      <div>
        <h2 className="text-base font-bold text-warm-900">{title}</h2>
        {desc && <p className="text-xs text-warm-500">{desc}</p>}
      </div>
    </div>
  );
}

export default function Analytics() {
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [groupBuys, setGroupBuys] = useState<GroupBuy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [analytics, gbs] = await Promise.all([
          api.analytics.get(),
          api.groupBuys.list(),
        ]);
        setData(analytics);
        setGroupBuys(gbs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalUsers = 500;

  const pieData: { name: string; value: number }[] =
    data?.categoryStats?.map((c: CategoryStat) => ({
      name: c.category,
      value: c.sales,
    })) || [];

  const barData = data?.topProducts?.slice(0, 10).map((p: TopProduct) => ({
    name: p.name.length > 8 ? p.name.slice(0, 7) + '…' : p.name,
    fullName: p.name,
    复购率: Math.round(p.repurchaseRate * 100),
  })) || [];

  const archivedGroupBuys = groupBuys
    .filter((g) => g.status === 'archived' || g.status === 'completed')
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white border border-warm-200 flex items-center justify-center text-warm-600 hover:bg-warm-50 hover:border-warm-300 transition-all"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-warm-900">数据统计中心</h1>
            <p className="text-sm text-warm-500">全方位洞察业务表现与智能推荐</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-2xl animate-pulse border border-warm-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in-up">
          <StatCard
            icon={TrendingUp}
            label="累计销售额"
            value={formatMoney(data?.totalSales || 0)}
            sub="全部团购累计"
            color={{
              bg: 'bg-primary-50',
              icon: 'text-primary-500',
              blur: 'bg-primary-500',
            }}
            delay={0}
          />
          <StatCard
            icon={ShoppingBag}
            label="总订单数"
            value={(data?.totalOrders || 0).toLocaleString()}
            sub="有效订单"
            color={{
              bg: 'bg-secondary-50',
              icon: 'text-secondary-600',
              blur: 'bg-secondary-500',
            }}
            delay={50}
          />
          <StatCard
            icon={Calendar}
            label="团购次数"
            value={(data?.totalGroupBuys || 0).toString()}
            sub="历史开团"
            color={{
              bg: 'bg-amber-50',
              icon: 'text-amber-600',
              blur: 'bg-amber-500',
            }}
            delay={100}
          />
          <StatCard
            icon={Users}
            label="覆盖用户数"
            value={totalUsers.toLocaleString()}
            sub="社区居民"
            color={{
              bg: 'bg-violet-50',
              icon: 'text-violet-600',
              blur: 'bg-violet-500',
            }}
            delay={150}
          />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 card p-5 md:p-6">
            <SectionHeader
              icon={TrendingUp}
              title="销售趋势"
              desc="最近30天销售额变化"
            />
            {loading ? (
              <div className="h-72 bg-warm-50 rounded-2xl animate-pulse" />
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data?.salesTrend || []}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF6B35" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#FF6B35" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0EFE9" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#9B9B9B', fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: '#E8E7DE' }}
                      tickFormatter={(v) => v.slice(5)}
                    />
                    <YAxis
                      tick={{ fill: '#9B9B9B', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `¥${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#fff',
                        borderRadius: 12,
                        border: '1px solid #E8E7DE',
                        boxShadow: '0 4px 24px -8px rgba(26,26,26,0.12)',
                        fontSize: 12,
                      }}
                      labelStyle={{ color: '#4A4A4A', fontWeight: 600 }}
                      formatter={(value: number) => [formatMoney(value), '销售额']}
                      labelFormatter={(label) => `日期：${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#FF6B35"
                      strokeWidth={2.5}
                      fill="url(#salesGradient)"
                      dot={false}
                      activeDot={{ r: 5, fill: '#FF6B35', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="card p-5 md:p-6">
            <SectionHeader
              icon={PieIcon}
              title="品类热度"
              desc="各品类销售占比"
            />
            {loading ? (
              <div className="h-72 bg-warm-50 rounded-2xl animate-pulse" />
            ) : pieData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-warm-400 text-sm">暂无数据</div>
            ) : (
              <>
                <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={getCategoryColor(entry.name)}
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#fff',
                        borderRadius: 12,
                        border: '1px solid #E8E7DE',
                        fontSize: 12,
                      }}
                      formatter={(value: number) => [formatMoney(value), '销售额']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mt-2">
                {pieData.slice(0, 6).map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                      style={{ background: getCategoryColor(entry.name) }}
                    />
                    <span className="text-[11px] text-warm-600 truncate">{entry.name}</span>
                  </div>
                ))}
              </div>
            </>
            )}
          </div>
        </div>

        <div className="card p-5 md:p-6 mb-8">
          <SectionHeader
            icon={BarChart3}
            title="复购率排行榜"
            desc="Top 10 商品复购率表现"
          />
          {loading ? (
            <div className="h-80 bg-warm-50 rounded-2xl animate-pulse" />
          ) : barData.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-warm-400 text-sm">暂无数据</div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EFE9" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#9B9B9B', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: '#E8E7DE' }}
                    tickFormatter={(v) => `${v}%`}
                    domain={[0, 'auto']}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#4A4A4A', fontSize: 11, fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#fff',
                      borderRadius: 12,
                      border: '1px solid #E8E7DE',
                      fontSize: 12,
                    }}
                    formatter={(value: number, _name: string, item: any) => (
                      [`${value}%`, '复购率', item.payload.fullName]
                    )}
                    cursor={{ fill: 'rgba(46, 196, 182, 0.1)' }}
                  />
                  <Bar
                    dataKey="复购率"
                    fill="#2EC4B6"
                    radius={[0, 8, 8, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <SectionHeader
              icon={Sparkles}
              title="智能推荐"
              desc="基于复购率与热度推荐下次开团商品"
            />
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-64 bg-white rounded-2xl animate-pulse border border-warm-100" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(data?.recommendedProducts || []).slice(0, 8).map((p: TopProduct, i: number) => (
                <div
                  key={p.productId}
                  className="group bg-white rounded-2xl border border-warm-100 overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="relative aspect-[4/3] bg-warm-50 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 right-2.5 bg-gradient-to-r from-violet-500 to-primary-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-soft flex items-center gap-0.5">
                      <Sparkles size={10} />
                      {Math.round(p.repurchaseRate * 100)}% 复购
                    </div>
                    <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur text-[10px] font-semibold px-2 py-0.5 rounded-full text-warm-700">
                      {p.category}
                    </div>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-sm font-bold text-warm-900 line-clamp-2 leading-snug mb-2 min-h-[2.5rem]">
                      {p.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-warm-500">历史销量</p>
                        <p className="text-xs font-semibold text-warm-700">
                          {p.orderCount} 单
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-warm-500">销售额</p>
                        <p className="text-xs font-semibold text-primary-500">
                          {formatMoney(p.sales)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 md:p-6">
          <SectionHeader
            icon={History}
            title="历史团购存档"
            desc="已完成/已归档团购记录"
          />
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 bg-warm-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : archivedGroupBuys.length === 0 ? (
            <div className="py-12 text-center text-warm-400 text-sm">暂无存档记录</div>
          ) : (
            <div className="relative pl-8">
              <div className="absolute left-3 top-2 bottom-2 w-px bg-warm-200" />
              {archivedGroupBuys.map((gb, i) => (
                <div key={gb.id} className="relative mb-5 last:mb-0">
                  <div className={cn(
                    'absolute -left-[22px] top-3 w-4 h-4 rounded-full border-2 flex items-center justify-center',
                    gb.status === 'archived' ? 'bg-warm-200 border-warm-400' : 'bg-secondary-100 border-secondary-400',
                  )}>
                    <div className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      gb.status === 'archived' ? 'bg-warm-500' : 'bg-secondary-500',
                    )} />
                  </div>
                  <div className="p-4 bg-warm-50/60 rounded-xl border border-warm-100 hover:bg-white hover:border-warm-200 transition-colors">
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h4 className="text-sm font-bold text-warm-900">
                        {gb.community} 团购
                      </h4>
                      <span className={cn(
                        'badge text-[10px]',
                        gb.status === 'archived' ? 'bg-warm-100 text-warm-600' : 'bg-secondary-50 text-secondary-700',
                      )}>
                        {gb.status === 'archived' ? '已归档' : '已完成'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-warm-500">
                      <span>📅 {formatDate(gb.createdAt)}</span>
                      <span>📍 {gb.pickupAddress.slice(0, 15)}…</span>
                      <span>📦 {gb.productIds.length} 款商品</span>
                      <span>💸 佣金率 {Math.round(gb.commissionRate * 100)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
