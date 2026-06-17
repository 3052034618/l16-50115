import { useEffect, useState } from 'react';
import {
  Wallet,
  Banknote,
  Clock,
  TrendingUp,
  Calendar,
  DollarSign,
  ChevronRight,
  CheckCircle2,
  ArrowUpRight,
  CreditCard,
  Building2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { FinanceOverview, Commission } from '@shared/types';

interface CommissionRow {
  id: string;
  groupBuyId: string;
  groupBuyName: string;
  orderCount: number;
  totalAmount: number;
  rate: number;
  commission: number;
  settled: boolean;
  createdAt: string;
}

const mockMonthly = [
  { month: '1月', amount: 820 },
  { month: '2月', amount: 1150 },
  { month: '3月', amount: 980 },
  { month: '4月', amount: 1420 },
  { month: '5月', amount: 1680 },
  { month: '6月', amount: 1286 },
];

export default function Finance() {
  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [rows, setRows] = useState<CommissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'settled' | 'pending'>('all');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await apiClient.get<FinanceOverview>('/leader/finance?leaderId=ld1');
        setOverview(data);
        const map = new Map<string, CommissionRow>();
        data.commissions.forEach((c: Commission) => {
          if (!map.has(c.groupBuyId)) {
            map.set(c.groupBuyId, {
              id: c.groupBuyId,
              groupBuyId: c.groupBuyId,
              groupBuyName: c.groupBuyName || '',
              orderCount: 0,
              totalAmount: 0,
              rate: c.rate,
              commission: 0,
              settled: c.settled,
              createdAt: c.createdAt,
            });
          }
          const row = map.get(c.groupBuyId)!;
          row.orderCount += 1;
          row.totalAmount += c.amount / c.rate;
          row.commission += c.amount;
          if (!c.settled) row.settled = false;
        });
        setRows(
          Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
        );
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredRows = rows.filter((r) => {
    if (filter === 'settled') return r.settled;
    if (filter === 'pending') return !r.settled;
    return true;
  });

  const chartData = overview?.monthlyCommission?.length
    ? overview.monthlyCommission.map((m) => ({ month: m.month, amount: m.amount }))
    : mockMonthly;

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      return d;
    }
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      alert('请输入有效金额');
      return;
    }
    if (amount > (overview?.settledCommission || 0)) {
      alert('提现金额不能超过已结算佣金');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setShowWithdraw(false);
      setWithdrawAmount('');
      alert(`提现申请已提交：¥${amount.toFixed(2)}，预计 1-3 个工作日到账`);
    }, 1200);
  };

  const maxBar = Math.max(...chartData.map((d) => d.amount));

  return (
    <AdminLayout role="leader" title="财务管理">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">财务管理</h1>
            <p className="text-warm-500 mt-1">查看佣金收入，申请提现</p>
          </div>
          <button
            onClick={() => setShowWithdraw(true)}
            disabled={!overview || overview.settledCommission <= 0}
            className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
          >
            <CreditCard className="w-4 h-4" />
            申请提现
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="relative stat-card bg-gradient-to-br from-primary-500 to-primary-600 text-white overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute right-6 top-6 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <p className="text-sm opacity-90">总佣金收入</p>
            <p className="text-3xl sm:text-4xl font-bold mt-3 tracking-tight">
              ¥{(overview?.totalCommission || 6336.5).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
            <div className="flex items-center gap-1 mt-4 text-xs opacity-80">
              <TrendingUp className="w-3.5 h-3.5" />
              较上月 +15.8%
            </div>
          </div>

          <div className="stat-card bg-white border-warm-100">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-secondary-100 flex items-center justify-center">
                <Banknote className="w-6 h-6 text-secondary-600" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-secondary-600 bg-secondary-50 px-2.5 py-1 rounded-full font-medium">
                <CheckCircle2 className="w-3 h-3" />
                可提现
              </span>
            </div>
            <p className="text-sm text-warm-500 mt-4">已结算佣金</p>
            <p className="text-3xl font-bold mt-2 text-warm-900">
              ¥{(overview?.settledCommission || 4250.3).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="stat-card bg-white border-warm-100">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-medium">
                <AlertCircle className="w-3 h-3" />
                待结算
              </span>
            </div>
            <p className="text-sm text-warm-500 mt-4">待结算佣金</p>
            <p className="text-3xl font-bold mt-2 text-amber-600">
              ¥{(overview?.pendingCommission || 2086.2).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-lg text-warm-900">月度佣金趋势</h2>
              <p className="text-sm text-warm-500 mt-0.5">近 6 个月佣金收入</p>
            </div>
            <div className="inline-flex items-center gap-2 text-sm text-warm-500">
              <Calendar className="w-4 h-4" />
              2024年
            </div>
          </div>

          <div className="h-64 sm:h-72">
            {loading ? (
              <div className="h-full flex items-center justify-center text-warm-400">
                加载中...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6B35" stopOpacity={1} />
                      <stop offset="100%" stopColor="#FFB080" stopOpacity={0.7} />
                    </linearGradient>
                    <linearGradient id="barGradLast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2EC4B6" stopOpacity={1} />
                      <stop offset="100%" stopColor="#6ED6CB" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E7DE" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#6E6E6E', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#9B9B9B', fontSize: 12 }}
                    tickFormatter={(v) => `¥${v}`}
                    width={55}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 107, 53, 0.06)' }}
                    contentStyle={{
                      background: 'white',
                      border: '1px solid #E8E7DE',
                      borderRadius: 14,
                      boxShadow: '0 4px 24px -8px rgba(26, 26, 26, 0.12)',
                      padding: '10px 14px',
                    }}
                    formatter={(value: number) => [`¥${value.toFixed(2)}`, '佣金收入']}
                    labelStyle={{ fontWeight: 600, color: '#1A1A1A', marginBottom: 4 }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          index === chartData.length - 1
                            ? 'url(#barGradLast)'
                            : entry.amount >= maxBar * 0.85
                            ? '#FF6B35'
                            : 'url(#barGrad)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-warm-100 text-center">
            {chartData.slice(-3).map((d, idx) => {
              const months = ['4月前', '上月', '本月'];
              return (
                <div key={idx}>
                  <p className="text-xs text-warm-500">{months[idx]}</p>
                  <p className={`font-bold mt-0.5 ${idx === 2 ? 'text-secondary-600' : 'text-warm-900'}`}>
                    ¥{d.amount}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5 border-b border-warm-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-warm-900">佣金明细</h2>
              <p className="text-sm text-warm-500 mt-0.5">共 {rows.length} 条记录</p>
            </div>
            <div className="inline-flex rounded-xl2 bg-warm-100 p-1 self-start sm:self-auto">
              {[
                { key: 'all', label: '全部' },
                { key: 'settled', label: '已结算' },
                { key: 'pending', label: '待结算' },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key as typeof filter)}
                  className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    filter === f.key
                      ? 'bg-white text-warm-900 shadow-soft'
                      : 'text-warm-500 hover:text-warm-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-warm-400">加载中...</div>
          ) : filteredRows.length === 0 ? (
            <div className="p-12 text-center text-warm-400">
              <DollarSign className="w-14 h-14 mx-auto mb-3 opacity-50" />
              暂无佣金记录
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead className="bg-warm-50 text-sm">
                  <tr>
                    <th className="text-left px-5 py-3 font-medium text-warm-500">团购活动</th>
                    <th className="text-center px-4 py-3 font-medium text-warm-500">订单数</th>
                    <th className="text-right px-4 py-3 font-medium text-warm-500">总金额</th>
                    <th className="text-center px-4 py-3 font-medium text-warm-500">佣金比例</th>
                    <th className="text-right px-4 py-3 font-medium text-warm-500">佣金金额</th>
                    <th className="text-center px-5 py-3 font-medium text-warm-500">结算状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-warm-100 text-sm">
                  {filteredRows.map((r) => (
                    <tr key={r.id} className="hover:bg-warm-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center flex-shrink-0">
                            <Calendar className="w-5 h-5 text-primary-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-warm-900 truncate">{r.groupBuyName}</p>
                            <p className="text-xs text-warm-400 mt-0.5">{formatDate(r.createdAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center text-warm-700">
                        <span className="inline-flex items-center justify-center min-w-[36px] h-8 px-2 rounded-lg bg-warm-100 font-medium">
                          {r.orderCount}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-warm-900">
                        ¥{r.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="tag bg-primary-50 text-primary-700">
                          {(r.rate * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="inline-flex items-center gap-1 font-bold text-primary-600">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          ¥{r.commission.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        {r.settled ? (
                          <span className="badge bg-secondary-100 text-secondary-700">
                            <CheckCircle2 className="w-3 h-3" />
                            已结算
                          </span>
                        ) : (
                          <span className="badge bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3" />
                            待结算
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showWithdraw && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setShowWithdraw(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-warm-100 flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-xl text-warm-900">申请提现</h2>
                <p className="text-sm text-warm-500 mt-0.5">提交后 1-3 个工作日到账</p>
              </div>
              <button
                onClick={() => setShowWithdraw(false)}
                className="p-2 rounded-lg hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-500" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div className="card-soft p-4 bg-gradient-to-br from-primary-50 to-white">
                <p className="text-sm text-warm-500">可提现金额</p>
                <p className="text-3xl font-bold text-primary-600 mt-1 tracking-tight">
                  ¥{(overview?.settledCommission || 4250.3).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </p>
                <button
                  onClick={() => setWithdrawAmount(String(overview?.settledCommission || 0))}
                  className="mt-2 text-xs text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                >
                  全部提现 <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              <div>
                <label className="label-base">提现金额</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-500 font-medium">¥</span>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    max={overview?.settledCommission || 0}
                    step="0.01"
                    className="input-base pl-8 py-3 text-xl font-bold"
                  />
                </div>
              </div>

              <div className="card-soft p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-warm-900">中国工商银行</p>
                    <p className="text-xs text-warm-500 mt-0.5">尾号 **** 8888</p>
                  </div>
                  <span className="tag bg-blue-50 text-blue-600 text-xs">默认</span>
                </div>
                <p className="text-xs text-warm-400">
                  提现金额将在审核通过后 1-3 个工作日内转入上述银行卡账户
                </p>
              </div>
            </div>

            <div className="p-5 border-t border-warm-100 flex gap-3 sm:rounded-b-3xl">
              <button
                onClick={() => setShowWithdraw(false)}
                className="flex-1 btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleWithdraw}
                disabled={submitting || !withdrawAmount}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                {submitting ? '提交中...' : '确认提现'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
