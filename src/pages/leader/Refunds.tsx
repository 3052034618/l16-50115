import { useEffect, useState } from 'react';
import {
  RotateCcw,
  User,
  Package,
  DollarSign,
  MessageSquare,
  ImageIcon,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  X,
  Eye,
  ChevronRight,
  Search,
  Filter,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { RefundRequest, RefundStatus } from '@shared/types';

type TabKey = 'pending' | 'processed';

const tabs: { key: TabKey; label: string; statuses: RefundStatus[] }[] = [
  { key: 'pending', label: '待审核', statuses: ['pending_leader'] },
  { key: 'processed', label: '已处理', statuses: ['pending_supplier', 'approved', 'rejected'] },
];

const statusConfig: Record<RefundStatus, { label: string; className: string }> = {
  pending_leader: { label: '待团长审核', className: 'bg-amber-100 text-amber-700' },
  pending_supplier: { label: '待供应商审核', className: 'bg-blue-100 text-blue-700' },
  approved: { label: '已同意退款', className: 'bg-secondary-100 text-secondary-700' },
  rejected: { label: '已拒绝', className: 'bg-red-100 text-red-700' },
};

export default function Refunds() {
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [allRefunds, setAllRefunds] = useState<RefundRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<RefundRequest | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await apiClient.get<RefundRequest[]>('/refunds?role=leader');
        setAllRefunds(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const currentTab = tabs.find((t) => t.key === activeTab)!;
    let filtered = allRefunds.filter((r) => currentTab.statuses.includes(r.status));
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          (r.userName || '').toLowerCase().includes(q) ||
          (r.productName || '').toLowerCase().includes(q) ||
          (r.reason || '').toLowerCase().includes(q),
      );
    }
    setRefunds(filtered);
  }, [activeTab, allRefunds, search]);

  const pendingCount = allRefunds.filter((r) => r.status === 'pending_leader').length;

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

  const handleApprove = async (refund: RefundRequest) => {
    if (!confirm(`确认同意该退款申请？将退款 ¥${refund.amount.toFixed(2)}`)) return;
    setProcessingId(refund.id);
    try {
      const updated = await apiClient.patch<RefundRequest>(`/refunds/${refund.id}/approve`, {
        note: '团长审核通过，同意退款',
      });
      setAllRefunds((prev) =>
        prev.map((r) => (r.id === refund.id ? updated : r)),
      );
    } catch (e) {
      alert('操作失败：' + (e as Error).message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = () => {
    if (!rejectModal) return;
    if (!rejectNote.trim()) {
      alert('请填写拒绝原因');
      return;
    }
    setSubmitting(true);
    setProcessingId(rejectModal.id);
    try {
      setTimeout(async () => {
        try {
          const updated = await apiClient.patch<RefundRequest>(`/refunds/${rejectModal.id}/reject`, {
            note: rejectNote,
          });
          setAllRefunds((prev) =>
            prev.map((r) => (r.id === rejectModal.id ? updated : r)),
          );
        } catch (e) {
          alert('操作失败：' + (e as Error).message);
        } finally {
          setSubmitting(false);
          setProcessingId(null);
          setRejectModal(null);
          setRejectNote('');
        }
      }, 500);
    } catch (e) {
      setSubmitting(false);
      setProcessingId(null);
    }
  };

  return (
    <AdminLayout role="leader" title="退款审核">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">退款审核</h1>
            <p className="text-warm-500 mt-1">审核用户提交的退款申请</p>
          </div>
          {pendingCount > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl2 bg-amber-50 border border-amber-200 self-start sm:self-auto">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span className="text-sm text-amber-700 font-medium">
                有 <span className="font-bold">{pendingCount}</span> 条退款待审核
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="card p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-amber-100 flex items-center justify-center mb-2">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-warm-900">{pendingCount}</p>
            <p className="text-xs text-warm-500 mt-0.5">待我审核</p>
          </div>
          <div className="card p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-secondary-100 flex items-center justify-center mb-2">
              <CheckCircle2 className="w-5 h-5 text-secondary-600" />
            </div>
            <p className="text-2xl font-bold text-warm-900">
              {allRefunds.filter((r) => r.status === 'approved').length}
            </p>
            <p className="text-xs text-warm-500 mt-0.5">已同意</p>
          </div>
          <div className="card p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-red-100 flex items-center justify-center mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-warm-900">
              {allRefunds.filter((r) => r.status === 'rejected').length}
            </p>
            <p className="text-xs text-warm-500 mt-0.5">已拒绝</p>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-warm-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex sm:flex-1">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
                <input
                  type="text"
                  placeholder="搜索用户、商品、原因..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-base pl-11"
                />
              </div>
              <button className="ml-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl2 border border-warm-200 text-warm-700 hover:bg-warm-50 transition-all text-sm font-medium">
                <Filter className="w-4 h-4" />
                筛选
              </button>
            </div>
            <div className="inline-flex rounded-xl2 bg-warm-100 p-1 self-start sm:self-auto">
              {tabs.map((tab) => {
                const count = allRefunds.filter((r) => tab.statuses.includes(r.status)).length;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative px-5 py-2 rounded-xl font-medium text-sm transition-all ${
                      isActive
                        ? 'bg-white text-warm-900 shadow-soft'
                        : 'text-warm-500 hover:text-warm-700'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {count > 0 && (
                      <span
                        className={`ml-2 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-medium ${
                          isActive
                            ? tab.key === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-primary-100 text-primary-700'
                            : 'bg-warm-200 text-warm-600'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-44 bg-warm-100 rounded-2xl" />
                ))}
              </div>
            ) : refunds.length === 0 ? (
              <div className="text-center py-16">
                <RotateCcw className="w-16 h-16 mx-auto mb-4 text-warm-300" />
                <p className="text-warm-500 mb-2">
                  {activeTab === 'pending' ? '暂无待审核的退款申请' : '暂无已处理的退款记录'}
                </p>
                {activeTab === 'pending' && (
                  <p className="text-sm text-warm-400">太棒了，您的处理非常及时！👏</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {refunds.map((r) => {
                  const cfg = statusConfig[r.status];
                  const isPending = r.status === 'pending_leader';
                  return (
                    <div
                      key={r.id}
                      className={`border rounded-2xl p-5 transition-all ${
                        isPending
                          ? 'border-amber-200 bg-amber-50/30 hover:shadow-hover hover:border-amber-300'
                          : 'border-warm-100 bg-white hover:shadow-soft'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center flex-shrink-0">
                              <User className="w-6 h-6 text-primary-700" />
                            </div>
                            {isPending && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white animate-pulse" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h3 className="font-bold text-warm-900">{r.userName || '未知用户'}</h3>
                              <span className={`badge ${cfg.className}`}>
                                {isPending && <Clock className="w-3 h-3" />}
                                {cfg.label}
                              </span>
                            </div>
                            <p className="text-sm text-warm-500 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              申请时间：{formatDate(r.createdAt)}
                            </p>

                            <div className="mt-3 card-soft p-3 bg-white">
                              <div className="flex items-center gap-3">
                                <div className="w-14 h-14 rounded-xl bg-warm-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                  <Package className="w-6 h-6 text-warm-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-warm-900 text-sm truncate">
                                    {r.productName || '订单部分商品退款'}
                                  </p>
                                  <p className="text-xs text-warm-500 mt-0.5">订单号：{r.orderId}</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <p className="text-xs text-warm-500">退款金额</p>
                                  <p className="font-bold text-lg text-red-600">¥{r.amount.toFixed(2)}</p>
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 space-y-2">
                              <div className="flex items-start gap-2 text-sm">
                                <MessageSquare className="w-4 h-4 text-warm-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <span className="text-warm-500">退款原因：</span>
                                  <span className="text-warm-800">{r.reason}</span>
                                </div>
                              </div>

                              {r.images && r.images.length > 0 && (
                                <div className="flex items-start gap-2">
                                  <ImageIcon className="w-4 h-4 text-warm-400 flex-shrink-0 mt-0.5" />
                                  <div className="flex gap-2 flex-wrap">
                                    {r.images.map((img, idx) => (
                                      <button
                                        key={idx}
                                        onClick={() => setPreviewImg(img)}
                                        className="group relative w-16 h-16 rounded-lg overflow-hidden border border-warm-200 hover:border-primary-300 transition-all"
                                      >
                                        <img
                                          src={img}
                                          alt={`凭证${idx + 1}`}
                                          className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                          <Eye className="w-4 h-4 text-white" />
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {r.processNote && (
                                <div
                                  className={`flex items-start gap-2 text-sm p-2.5 rounded-lg ${
                                    r.status === 'approved'
                                      ? 'bg-secondary-50'
                                      : r.status === 'rejected'
                                      ? 'bg-red-50'
                                      : 'bg-blue-50'
                                  }`}
                                >
                                  <MessageSquare
                                    className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                                      r.status === 'approved'
                                        ? 'text-secondary-600'
                                        : r.status === 'rejected'
                                        ? 'text-red-600'
                                        : 'text-blue-600'
                                    }`}
                                  />
                                  <div>
                                    <span
                                      className={`font-medium ${
                                        r.status === 'approved'
                                          ? 'text-secondary-700'
                                          : r.status === 'rejected'
                                          ? 'text-red-700'
                                          : 'text-blue-700'
                                      }`}
                                    >
                                      处理说明：
                                    </span>
                                    <span className="text-warm-700">{r.processNote}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {isPending && (
                          <div className="flex lg:flex-col gap-2 lg:gap-2 lg:min-w-[130px]">
                            <button
                              onClick={() => handleApprove(r)}
                              disabled={processingId === r.id}
                              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl2 bg-secondary-500 text-white hover:bg-secondary-600 transition-all text-sm font-medium shadow-soft disabled:opacity-60"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              {processingId === r.id ? '处理中...' : '同意退款'}
                            </button>
                            <button
                              onClick={() => setRejectModal(r)}
                              disabled={processingId === r.id}
                              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl2 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all text-sm font-medium disabled:opacity-60"
                            >
                              <XCircle className="w-4 h-4" />
                              拒绝
                            </button>
                          </div>
                        )}

                        {!isPending && (
                          <div className="flex items-center justify-end lg:min-w-[130px]">
                            <span className="text-xs text-warm-400 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {r.processedAt ? formatDate(r.processedAt) : '处理中'}
                              <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {rejectModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setRejectModal(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-warm-100 flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-xl text-warm-900">拒绝退款</h2>
                <p className="text-sm text-warm-500 mt-0.5">请填写拒绝原因</p>
              </div>
              <button
                onClick={() => setRejectModal(null)}
                className="p-2 rounded-lg hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-500" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="card-soft p-3 bg-red-50/50 border-red-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-warm-900">
                      {rejectModal.productName || '订单退款'}
                    </p>
                    <p className="text-xs text-warm-500 mt-0.5">用户：{rejectModal.userName}</p>
                  </div>
                  <p className="font-bold text-xl text-red-600">¥{rejectModal.amount.toFixed(2)}</p>
                </div>
              </div>

              <div>
                <label className="label-base">
                  拒绝原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder="请详细说明拒绝该退款申请的原因..."
                  rows={4}
                  className="input-base resize-none"
                />
                <p className="text-xs text-warm-400 mt-1.5">
                  此原因将通知给用户，请客观说明
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-warm-500">快捷选择：</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    '商品已过保质期',
                    '非质量问题，不予退款',
                    '用户未提供有效凭证',
                    '商品已使用影响二次销售',
                  ].map((t) => (
                    <button
                      key={t}
                      onClick={() => setRejectNote(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                        rejectNote === t
                          ? 'border-red-300 bg-red-50 text-red-700'
                          : 'border-warm-200 text-warm-600 hover:border-warm-300 hover:bg-warm-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-warm-100 flex gap-3 sm:rounded-b-3xl">
              <button
                onClick={() => setRejectModal(null)}
                className="flex-1 btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                disabled={submitting || !rejectNote.trim()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl2 bg-red-500 text-white hover:bg-red-600 transition-all font-medium shadow-soft disabled:opacity-50"
              >
                {submitting ? '提交中...' : '确认拒绝'}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewImg && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up"
          onClick={() => setPreviewImg(null)}
        >
          <button
            onClick={() => setPreviewImg(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={previewImg}
            alt="凭证预览"
            className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </AdminLayout>
  );
}
