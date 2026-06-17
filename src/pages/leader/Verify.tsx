import { useEffect, useState, useRef } from 'react';
import {
  QrCode,
  Search,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  User,
  Clock,
  DollarSign,
  Sparkles,
  AlertTriangle,
  Package,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { Order } from '@shared/types';

type FeedbackType = 'success' | 'error' | null;

interface VerifyRecord {
  id: string;
  userName: string;
  userPhone: string;
  productCount: number;
  totalAmount: number;
  verifiedAt: string;
  order: Order;
}

const mockRecords: VerifyRecord[] = [
  {
    id: 'v1',
    userName: '张阿姨',
    userPhone: '137****0001',
    productCount: 4,
    totalAmount: 156.8,
    verifiedAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    order: {} as Order,
  },
  {
    id: 'v2',
    userName: '刘姐',
    userPhone: '137****0002',
    productCount: 2,
    totalAmount: 89.5,
    verifiedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    order: {} as Order,
  },
  {
    id: 'v3',
    userName: '陈大爷',
    userPhone: '137****0003',
    productCount: 6,
    totalAmount: 234.0,
    verifiedAt: new Date(Date.now() - 1000 * 60 * 52).toISOString(),
    order: {} as Order,
  },
  {
    id: 'v4',
    userName: '小赵',
    userPhone: '137****0004',
    productCount: 3,
    totalAmount: 108.6,
    verifiedAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    order: {} as Order,
  },
  {
    id: 'v5',
    userName: '孙女士',
    userPhone: '137****0005',
    productCount: 5,
    totalAmount: 186.4,
    verifiedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    order: {} as Order,
  },
];

export default function Verify() {
  const [pickupCode, setPickupCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackType>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [lastVerified, setLastVerified] = useState<Order | null>(null);
  const [records, setRecords] = useState<VerifyRecord[]>(mockRecords);
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (feedback) {
      const t = setTimeout(() => {
        setFeedback(null);
        setFeedbackMsg('');
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [feedback]);

  const showSuccess = (order: Order, msg: string) => {
    setFeedback('success');
    setFeedbackMsg(msg);
    setLastVerified(order);
    const prodCount = order.items.reduce((s, it) => s + it.quantity, 0);
    setRecords((prev) => [
      {
        id: 'v' + Date.now(),
        userName: order.userName,
        userPhone: order.userPhone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
        productCount: prodCount,
        totalAmount: order.totalAmount,
        verifiedAt: new Date().toISOString(),
        order,
      },
      ...prev,
    ]);
  };

  const showError = (msg: string) => {
    setFeedback('error');
    setFeedbackMsg(msg);
    setShaking(true);
    setTimeout(() => setShaking(false), 500);
  };

  const handleVerify = async () => {
    const code = pickupCode.trim().toUpperCase();
    if (!code) {
      showError('请输入取货码');
      return;
    }
    setVerifying(true);
    try {
      const order = await apiClient.get<Order>(`/orders/pickup/${code}`);
      if (order.status === 'picked') {
        showError('该订单已核销过了');
      } else {
        const verified = await apiClient.patch<Order>(`/orders/${order.id}/verify`);
        showSuccess(verified, `核销成功！${verified.userName} 的订单`);
        setPickupCode('');
      }
    } catch (e) {
      showError((e as Error).message || '取货码无效，请检查');
    } finally {
      setVerifying(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleVerify();
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diff < 1) return '刚刚';
    if (diff < 60) return `${diff}分钟前`;
    if (diff < 1440) return `${Math.floor(diff / 60)}小时前`;
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const todayTotal = records.reduce(
    (sum, r) => ({ count: sum.count + 1, amount: sum.amount + r.totalAmount }),
    { count: 0, amount: 0 },
  );

  return (
    <AdminLayout role="leader" title="扫码核销">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">扫码核销</h1>
          <p className="text-warm-500 mt-1">扫描取货码或手动输入完成核销</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div
              className={`relative card overflow-hidden transition-all duration-300 ${
                feedback === 'success'
                  ? 'ring-4 ring-secondary-300 border-secondary-300'
                  : feedback === 'error'
                  ? `ring-4 ring-red-300 border-red-300 ${shaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`
                  : ''
              }`}
              style={
                feedback === 'error'
                  ? ({
                      ['--tw-animate-shake' as never]:
                        'shake 0.5s ease-in-out',
                    } as React.CSSProperties)
                  : undefined
              }
            >
              <div className="p-6 sm:p-10 flex flex-col items-center">
                <div className="relative w-64 h-64 sm:w-72 sm:h-72">
                  <div className="absolute inset-0 rounded-3xl border-4 border-primary-200" />
                  <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary-500 rounded-tl-2xl" />
                  <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary-500 rounded-tr-2xl" />
                  <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary-500 rounded-bl-2xl" />
                  <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary-500 rounded-br-2xl" />

                  <div className="absolute inset-8 rounded-2xl bg-gradient-to-br from-warm-50 to-white flex items-center justify-center overflow-hidden">
                    <div className="text-center z-10">
                      <div className="relative">
                        <QrCode className="w-28 h-28 mx-auto text-primary-400" />
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-secondary-500 rounded-full flex items-center justify-center shadow-soft">
                          <Sparkles className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-warm-500">对准取货码扫描</p>
                      <p className="text-xs text-warm-400 mt-1">支持手机摄像头扫码</p>
                    </div>

                    <div className="absolute inset-x-4 top-4 bottom-4 overflow-hidden pointer-events-none">
                      <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary-500 to-transparent animate-scan shadow-[0_0_20px_rgba(255,107,53,0.5)] rounded-full" />
                    </div>
                  </div>

                  {feedback && (
                    <div className="absolute inset-0 flex items-center justify-center z-20 bg-white/80 backdrop-blur-sm rounded-3xl animate-fade-in-up">
                      <div className="text-center">
                        {feedback === 'success' ? (
                          <>
                            <div className="relative mx-auto w-20 h-20">
                              <div className="absolute inset-0 rounded-full bg-secondary-100 animate-ping opacity-75" />
                              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-secondary-400 to-secondary-600 flex items-center justify-center shadow-soft">
                                <CheckCircle2 className="w-10 h-10 text-white" />
                              </div>
                            </div>
                            <p className="mt-4 font-bold text-xl text-secondary-700">核销成功！</p>
                            <p className="mt-1 text-sm text-warm-600">{feedbackMsg}</p>
                            {lastVerified && (
                              <div className="mt-4 card-soft p-3 max-w-xs mx-auto text-left">
                                <p className="text-sm font-medium text-warm-900">{lastVerified.userName}</p>
                                <p className="text-xs text-warm-500 mt-1">
                                  {lastVerified.items.length} 件商品 · 共 ¥{lastVerified.totalAmount.toFixed(2)}
                                </p>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="relative mx-auto w-20 h-20">
                              <div className="absolute inset-0 rounded-full bg-red-100 animate-ping opacity-75" />
                              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center shadow-soft">
                                <XCircle className="w-10 h-10 text-white" />
                              </div>
                            </div>
                            <p className="mt-4 font-bold text-xl text-red-700">核销失败</p>
                            <p className="mt-1 text-sm text-warm-600 flex items-center justify-center gap-1">
                              <AlertTriangle className="w-4 h-4" />
                              {feedbackMsg}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-full max-w-md mt-8 space-y-3">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-400" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={pickupCode}
                      onChange={(e) => setPickupCode(e.target.value.toUpperCase())}
                      onKeyDown={handleKeyDown}
                      placeholder="输入或扫描 6 位取货码"
                      maxLength={6}
                      className="input-base pl-12 pr-32 py-4 text-2xl font-mono tracking-widest text-center uppercase"
                      autoFocus
                    />
                    <button
                      onClick={handleVerify}
                      disabled={verifying || !pickupCode.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2.5 px-5 disabled:opacity-50"
                    >
                      {verifying ? '核销中...' : '核销'}
                    </button>
                  </div>
                  <p className="text-center text-xs text-warm-400">
                    取货码为 6 位字母数字组合，例如 <span className="font-mono text-primary-600">A8X3K9</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="card p-4 text-center">
                <div className="w-10 h-10 mx-auto rounded-xl bg-primary-100 flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-5 h-5 text-primary-600" />
                </div>
                <p className="text-2xl font-bold text-warm-900">{todayTotal.count}</p>
                <p className="text-xs text-warm-500 mt-0.5">今日核销</p>
              </div>
              <div className="card p-4 text-center">
                <div className="w-10 h-10 mx-auto rounded-xl bg-secondary-100 flex items-center justify-center mb-2">
                  <Package className="w-5 h-5 text-secondary-600" />
                </div>
                <p className="text-2xl font-bold text-warm-900">
                  {records.reduce((s, r) => s + r.productCount, 0)}
                </p>
                <p className="text-xs text-warm-500 mt-0.5">商品件数</p>
              </div>
              <div className="card p-4 text-center">
                <div className="w-10 h-10 mx-auto rounded-xl bg-amber-100 flex items-center justify-center mb-2">
                  <DollarSign className="w-5 h-5 text-amber-600" />
                </div>
                <p className="text-2xl font-bold text-primary-600">¥{todayTotal.amount.toFixed(0)}</p>
                <p className="text-xs text-warm-500 mt-0.5">核销金额</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card h-full flex flex-col max-h-[calc(100vh-200px)] lg:max-h-none">
              <div className="p-5 border-b border-warm-100 flex items-center justify-between flex-shrink-0">
                <div>
                  <h2 className="font-display font-bold text-lg text-warm-900">今日核销记录</h2>
                  <p className="text-sm text-warm-500 mt-0.5">今天共 {records.length} 条记录</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-secondary-500 animate-pulse-soft" />
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin">
                {records.length === 0 ? (
                  <div className="p-12 text-center text-warm-400">
                    <ShoppingBag className="w-14 h-14 mx-auto mb-3 opacity-50" />
                    暂无核销记录
                  </div>
                ) : (
                  <div className="divide-y divide-warm-100">
                    {records.map((r, idx) => (
                      <div
                        key={r.id}
                        className="p-4 hover:bg-warm-50/80 transition-colors"
                        style={{ animationDelay: `${idx * 50}ms` }}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-5 h-5 text-warm-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-warm-900 truncate">{r.userName}</p>
                              <span className="text-xs text-warm-400 flex items-center gap-1 flex-shrink-0">
                                <Clock className="w-3 h-3" />
                                {formatTime(r.verifiedAt)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-3 text-sm text-warm-500">
                                <span className="flex items-center gap-1">
                                  <Package className="w-3.5 h-3.5" />
                                  {r.productCount} 件
                                </span>
                                <span className="text-warm-300">·</span>
                                <span className="text-xs text-warm-400">{r.userPhone}</span>
                              </div>
                              <span className="font-bold text-primary-600">
                                ¥{r.totalAmount.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
          20%, 40%, 60%, 80% { transform: translateX(6px); }
        }
      `}</style>
    </AdminLayout>
  );
}
