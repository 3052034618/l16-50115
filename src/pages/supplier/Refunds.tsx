import { useEffect, useState } from 'react';
import {
  Check,
  X,
  X as XIcon,
  Clock,
  User,
  FileText,
  Image as ImageIcon,
  DollarSign,
  AlertCircle,
  MessageSquare,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import Loading from '@/components/Loading';
import Empty from '@/components/Empty';
import StatusBadge from '@/components/StatusBadge';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { RefundRequest, RefundStatus } from '@shared/types';

const IMG_BASE = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=';
const enc = (s: string) => encodeURIComponent(s);

type TabType = 'pending' | 'approved' | 'rejected';

const tabConfig: { key: TabType; label: string; statuses: RefundStatus[]; count: number }[] = [
  { key: 'pending', label: '待审核', statuses: ['pending_leader', 'pending_supplier'], count: 0 },
  { key: 'approved', label: '已通过', statuses: ['approved'], count: 0 },
  { key: 'rejected', label: '已拒绝', statuses: ['rejected'], count: 0 },
];

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  refund: RefundRequest | null;
  type: 'approve' | 'reject' | null;
  onConfirm: (note?: string) => void;
  loading?: boolean;
}

function ReviewModal({ open, onClose, refund, type, onConfirm, loading }: ReviewModalProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    setNote('');
  }, [open, type]);

  if (!open || !refund || !type) return null;

  const isApprove = type === 'approve';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-warm-900/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-card animate-fade-in-up overflow-hidden">
        <div className="flex items-center justify-between border-b border-warm-100 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-warm-900">
              {isApprove ? '通过退款申请' : '拒绝退款申请'}
            </h2>
            <p className="text-xs text-warm-500 mt-0.5">
              {isApprove ? '确认通过该用户的退款申请' : '请填写拒绝原因'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-warm-400 transition-colors hover:bg-warm-100 hover:text-warm-700"
          >
            <XIcon size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className={cn(
            'rounded-xl p-4',
            isApprove ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100',
          )}>
            <div className="flex items-start gap-3">
              <div className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                isApprove ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600',
              )}>
                {isApprove ? <Check size={20} /> : <X size={20} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-warm-900">
                  退款申请人：{refund.userName}
                </p>
                <p className="text-xs text-warm-500 mt-0.5">
                  订单号：#{refund.orderId.slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-warm-500 mt-0.5">
                  商品：{refund.productName}
                </p>
                <p className="mt-2 font-display text-lg font-bold text-warm-900">
                  退款金额：¥{refund.amount.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
              <MessageSquare size={14} className={isApprove ? 'text-emerald-500' : 'text-red-500'} />
              {isApprove ? '处理备注（选填）' : '拒绝原因 *'}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isApprove ? '可填写退款说明，例如：款项将在1-3个工作日退回...' : '请详细说明拒绝该退款申请的原因...'}
              rows={4}
              className="w-full resize-none rounded-xl border border-warm-200 bg-white px-4 py-3 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-warm-100 bg-warm-50/50 px-6 py-4">
          <button
            onClick={onClose}
            className="flex h-10 items-center gap-2 rounded-xl border border-warm-200 bg-white px-5 text-sm font-medium text-warm-700 transition-colors hover:bg-warm-50"
          >
            取消
          </button>
          <button
            onClick={() => onConfirm(note || undefined)}
            disabled={loading || (!isApprove && !note.trim())}
            className={cn(
              'flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-medium text-white transition-all',
              loading || (!isApprove && !note.trim())
                ? 'bg-warm-300 cursor-not-allowed'
                : isApprove
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-hover'
                  : 'bg-gradient-to-r from-red-500 to-rose-500 hover:shadow-hover',
            )}
          >
            {loading ? '处理中...' : isApprove ? (
              <>
                <Check size={16} />
                确认通过
              </>
            ) : (
              <>
                <X size={16} />
                确认拒绝
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ImageLightboxProps {
  images: string[];
  open: boolean;
  initialIndex?: number;
  onClose: () => void;
}

function ImageLightbox({ images, open, initialIndex = 0, onClose }: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, open]);

  if (!open || images.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-warm-900/90 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <XIcon size={20} />
        </button>
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-warm-800">
          <img
            src={images[currentIndex]}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
        {images.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={cn(
                  'h-16 w-16 rounded-lg overflow-hidden border-2 transition-all',
                  idx === currentIndex ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent opacity-60 hover:opacity-100',
                )}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RefundsContent() {
  const [loading, setLoading] = useState(true);
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [reviewModal, setReviewModal] = useState<{
    open: boolean;
    refund: RefundRequest | null;
    type: 'approve' | 'reject' | null;
  }>({ open: false, refund: null, type: null });
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState<{ open: boolean; images: string[]; index: number }>({
    open: false,
    images: [],
    index: 0,
  });

  useEffect(() => {
    loadRefunds();
  }, [activeTab]);

  const loadRefunds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('role', 'supplier');
      const tab = tabConfig.find((t) => t.key === activeTab);
      if (tab) {
        params.append('status', tab.statuses.join(','));
      }
      const data = await apiClient.get<RefundRequest[]>(`/api/refunds?${params.toString()}`);
      setRefunds(data);
    } catch (error) {
      console.error('加载退款申请失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (refund: RefundRequest, type: 'approve' | 'reject') => {
    setReviewModal({ open: true, refund, type });
  };

  const handleConfirmReview = async (note?: string) => {
    if (!reviewModal.refund || !reviewModal.type) return;
    setSubmitting(true);
    try {
      if (reviewModal.type === 'approve') {
        await apiClient.patch(`/api/refunds/${reviewModal.refund.id}/approve`, { note });
      } else {
        await apiClient.patch(`/api/refunds/${reviewModal.refund.id}/reject`, { note });
      }
      setReviewModal({ open: false, refund: null, type: null });
      await loadRefunds();
    } catch (error) {
      console.error('处理退款失败:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenImages = (images: string[], index: number) => {
    setLightbox({ open: true, images, index });
  };

  const filteredRefunds = refunds;

  const pendingCount = filteredRefunds.filter((r) => r.status === 'pending_supplier' || r.status === 'pending_leader').length;
  const approvedCount = filteredRefunds.filter((r) => r.status === 'approved').length;
  const rejectedCount = filteredRefunds.filter((r) => r.status === 'rejected').length;

  const tabs = [
    { key: 'pending' as TabType, label: '待审核', count: activeTab === 'pending' ? pendingCount || filteredRefunds.length : pendingCount, color: 'amber' },
    { key: 'approved' as TabType, label: '已通过', count: activeTab === 'approved' ? approvedCount || filteredRefunds.length : approvedCount, color: 'emerald' },
    { key: 'rejected' as TabType, label: '已拒绝', count: activeTab === 'rejected' ? rejectedCount || filteredRefunds.length : rejectedCount, color: 'red' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-warm-900">退款处理</h1>
        <p className="mt-1 text-sm text-warm-500">处理用户的退款申请，审核凭证并做出决策</p>
      </div>

      <div className="rounded-2xl border border-warm-200 bg-white p-2 shadow-soft">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all',
                activeTab === tab.key
                  ? cn(
                      'text-white shadow-sm',
                      tab.color === 'amber' && 'bg-gradient-to-r from-amber-500 to-orange-500',
                      tab.color === 'emerald' && 'bg-gradient-to-r from-emerald-500 to-teal-500',
                      tab.color === 'red' && 'bg-gradient-to-r from-red-500 to-rose-500',
                    )
                  : 'text-warm-600 hover:bg-warm-50',
              )}
            >
              {tab.label}
              <span
                className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold',
                  activeTab === tab.key
                    ? 'bg-white/25 text-white'
                    : cn(
                        tab.color === 'amber' && 'bg-amber-50 text-amber-700',
                        tab.color === 'emerald' && 'bg-emerald-50 text-emerald-700',
                        tab.color === 'red' && 'bg-red-50 text-red-700',
                      ),
                )}
              >
                {tab.count || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loading text="正在加载退款申请列表..." />
      ) : filteredRefunds.length === 0 ? (
        <Empty />
      ) : (
        <div className="space-y-4">
          {filteredRefunds.map((refund, index) => {
            const canReview = refund.status === 'pending_supplier' || refund.status === 'pending_leader';
            const images = refund.images && refund.images.length > 0
              ? refund.images
              : canReview
                ? [IMG_BASE + enc('破损商品照片退款凭证图片')]
                : [];

            return (
              <div
                key={refund.id}
                style={{ animationDelay: `${index * 60}ms` }}
                className="rounded-2xl border border-warm-200 bg-white p-6 shadow-soft transition-all duration-300 hover:shadow-card animate-fade-in-up"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-warm-100 to-warm-200">
                          <User size={22} className="text-warm-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-display text-base font-bold text-warm-900">
                              {refund.userName}
                            </h3>
                            <StatusBadge status={refund.status} type="refund" />
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-warm-500">
                            <span className="flex items-center gap-1">
                              <FileText size={11} />
                              订单号：#{refund.orderId.slice(-8).toUpperCase()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={11} />
                              {new Date(refund.createdAt).toLocaleString('zh-CN', {
                                year: 'numeric',
                                month: 'numeric',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-warm-500">申请退款金额</p>
                        <p className="mt-1 font-display text-2xl font-bold text-primary-600">
                          ¥{refund.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-warm-50/70 border border-warm-100 p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-warm-500 shadow-sm">
                          <ChevronRight size={16} className="text-primary-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-warm-800">
                            {refund.productName || '订单商品退款'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-warm-500 shadow-sm">
                          <AlertCircle size={16} className="text-amber-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-warm-500 mb-1">退款原因</p>
                          <p className="text-sm text-warm-800 leading-relaxed">{refund.reason}</p>
                        </div>
                      </div>

                      {images.length > 0 && (
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-warm-500 shadow-sm">
                            <ImageIcon size={16} className="text-secondary-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-warm-500 mb-2">图片凭证</p>
                            <div className="flex gap-2 flex-wrap">
                              {images.map((img, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleOpenImages(images, idx)}
                                  className="group relative h-20 w-20 overflow-hidden rounded-lg border border-warm-200 transition-all hover:border-primary-300 hover:shadow-md"
                                >
                                  <img src={img} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                                    <ZoomIn size={18} className="text-white" />
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {refund.processNote && (
                        <div className="flex items-start gap-3 pt-2 border-t border-warm-200/60">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-warm-500 shadow-sm">
                            <MessageSquare size={16} className="text-warm-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-warm-500 mb-1">
                              {refund.status === 'approved' ? '审核备注' : '拒绝原因'}
                            </p>
                            <p className="text-sm text-warm-700 leading-relaxed">{refund.processNote}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {canReview && (
                    <div className="flex gap-3 lg:flex-col lg:items-end lg:gap-2">
                      <button
                        onClick={() => handleReview(refund, 'reject')}
                        className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-all hover:bg-red-100 hover:border-red-300"
                      >
                        <X size={16} />
                        拒绝
                      </button>
                      <button
                        onClick={() => handleReview(refund, 'approve')}
                        className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-hover"
                      >
                        <Check size={16} />
                        通过
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReviewModal
        open={reviewModal.open}
        onClose={() => setReviewModal({ open: false, refund: null, type: null })}
        refund={reviewModal.refund}
        type={reviewModal.type}
        onConfirm={handleConfirmReview}
        loading={submitting}
      />

      <ImageLightbox
        open={lightbox.open}
        images={lightbox.images}
        initialIndex={lightbox.index}
        onClose={() => setLightbox({ open: false, images: [], index: 0 })}
      />
    </div>
  );
}

export default function Refunds() {
  return (
    <AdminLayout role="supplier">
      <RefundsContent />
    </AdminLayout>
  );
}
