import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  X,
  Image as ImageIcon,
  Check,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { api } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { Order, OrderItem } from '@shared/types';
import { formatMoney, formatDateTime } from '@shared/utils';

const REFUND_REASONS = [
  { key: 'quality', label: '质量问题' },
  { key: 'wrong', label: '发错货' },
  { key: 'fresh', label: '不新鲜' },
  { key: 'other', label: '其他' },
];

interface ItemSelectProps {
  item: OrderItem;
  selected: boolean;
  onToggle: () => void;
}

function ItemSelect({ item, selected, onToggle }: ItemSelectProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
        selected
          ? 'border-primary-400 bg-primary-50/60'
          : 'border-warm-100 bg-white hover:border-warm-200',
      )}
    >
      <div
        className={cn(
          'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors',
          selected
            ? 'bg-primary-500 border-primary-500'
            : 'border-warm-300 bg-white',
        )}
      >
        {selected && <Check size={12} className="text-white" strokeWidth={3} />}
      </div>
      <div className="w-14 h-14 rounded-lg overflow-hidden bg-warm-50 flex-shrink-0 border border-warm-100">
        <img
          src={item.productImage}
          alt={item.productName}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-warm-900 line-clamp-2 leading-snug">
          {item.productName}
        </p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-warm-500">
            ×{item.quantity} {item.unit}
          </span>
          <span className="text-sm font-bold text-primary-500">
            {formatMoney(item.subtotal)}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function RefundApply() {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const currentUser = useAppStore((s) => s.currentUser);
  const setUserOrders = useAppStore((s) => s.setUserOrders);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [refundAll, setRefundAll] = useState(true);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [reason, setReason] = useState<string>('');
  const [reasonOpen, setReasonOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const allOrders = await api.orders.list();
        const found = allOrders.find((o: Order) => o.id === orderId);
        if (found) {
          setOrder(found);
          setSelectedItems(new Set(found.items.map((i) => i.productId)));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [orderId]);

  const toggleItem = (productId: string) => {
    const next = new Set(selectedItems);
    if (next.has(productId)) {
      next.delete(productId);
    } else {
      next.add(productId);
    }
    setSelectedItems(next);
  };

  useEffect(() => {
    if (refundAll && order) {
      setSelectedItems(new Set(order.items.map((i) => i.productId)));
    }
  }, [refundAll, order]);

  const refundAmount = order
    ? order.items
        .filter((i) => selectedItems.has(i.productId))
        .reduce((s, i) => s + i.subtotal, 0)
    : 0;

  const handleAddImage = () => {
    if (images.length >= 3) return;
    const placeholder = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=${encodeURIComponent(
      `退款凭证照片${images.length + 1}商品问题`,
    )}`;
    setImages([...images, placeholder]);
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!order || !currentUser) return;
    if (!reason) {
      alert('请选择退款原因');
      return;
    }
    if (selectedItems.size === 0) {
      alert('请选择退款商品');
      return;
    }
    if (description.trim().length < 5) {
      alert('请详细描述问题（至少5个字）');
      return;
    }

    setSubmitting(true);
    try {
      await api.refunds.create({
        orderId: order.id,
        userId: currentUser.id,
        userName: currentUser.name,
        productId: selectedItems.size === 1 ? Array.from(selectedItems)[0] : undefined,
        productName:
          selectedItems.size === 1
            ? order.items.find((i) => i.productId === Array.from(selectedItems)[0])
                ?.productName
            : undefined,
        reason: REFUND_REASONS.find((r) => r.key === reason)?.label + '：' + description.trim(),
        images: images.length > 0 ? images : undefined,
        amount: Number(refundAmount.toFixed(2)),
      });
      alert('退款申请已提交，请等待团长审核');
      const myOrders = await api.orders.list(currentUser.id);
      setUserOrders(myOrders);
      navigate('/u/orders');
    } catch (e) {
      alert('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-[430px] mx-auto bg-white min-h-screen shadow-xl relative pb-28">
        <div className="sticky top-0 z-30 bg-white border-b border-warm-100">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full bg-warm-100 flex items-center justify-center text-warm-700 hover:bg-warm-200 active:scale-95 transition-all"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-lg font-bold text-warm-900">申请退款</h1>
          </div>
        </div>

        {loading ? (
          <div className="p-4 space-y-4">
            <div className="h-32 bg-warm-100 rounded-2xl animate-pulse" />
            <div className="h-40 bg-warm-100 rounded-2xl animate-pulse" />
            <div className="h-24 bg-warm-100 rounded-2xl animate-pulse" />
          </div>
        ) : !order ? (
          <div className="py-20 text-center px-6">
            <AlertCircle size={48} className="mx-auto text-warm-300 mb-3" />
            <p className="text-warm-500">订单不存在</p>
            <button
              onClick={() => navigate('/u/orders')}
              className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-xl text-sm"
            >
              返回订单
            </button>
          </div>
        ) : (
          <div className="p-3 space-y-3">
            <div className="bg-gradient-to-br from-warm-50 to-white p-4 rounded-2xl border border-warm-100">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-warm-500">订单信息</span>
                <span className="text-xs text-warm-400">#{order.id.slice(-8)}</span>
              </div>
              <h3 className="text-sm font-bold text-warm-900 mb-1.5">
                {order.groupBuyName}
              </h3>
              <div className="flex items-center justify-between text-xs text-warm-500 mb-2">
                <span>下单时间：{formatDateTime(order.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-warm-100">
                <span className="text-xs text-warm-500">订单金额</span>
                <span className="text-lg font-black text-primary-500">
                  {formatMoney(order.totalAmount)}
                </span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-warm-100 shadow-soft">
              <p className="text-sm font-bold text-warm-800 mb-3">退款范围</p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={() => setRefundAll(true)}
                  className={cn(
                    'py-2.5 rounded-xl text-sm font-medium transition-all border-2',
                    refundAll
                      ? 'bg-primary-500 text-white border-primary-500 shadow-soft'
                      : 'bg-warm-50 text-warm-600 border-warm-100 hover:border-warm-200',
                  )}
                >
                  整单退款
                </button>
                <button
                  onClick={() => setRefundAll(false)}
                  className={cn(
                    'py-2.5 rounded-xl text-sm font-medium transition-all border-2',
                    !refundAll
                      ? 'bg-primary-500 text-white border-primary-500 shadow-soft'
                      : 'bg-warm-50 text-warm-600 border-warm-100 hover:border-warm-200',
                  )}
                >
                  单项退款
                </button>
              </div>
              {!refundAll && (
                <p className="text-xs text-warm-500 mb-2 flex items-center gap-1">
                  <AlertCircle size={12} />请选择需要退款的商品
                </p>
              )}
              <div className="space-y-2">
                {order.items.map((item) => (
                  <ItemSelect
                    key={item.productId}
                    item={item}
                    selected={selectedItems.has(item.productId)}
                    onToggle={() => !refundAll && toggleItem(item.productId)}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-warm-100 shadow-soft">
              <p className="text-sm font-bold text-warm-800 mb-3">退款原因</p>
              <div className="relative">
                <button
                  onClick={() => setReasonOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-warm-50 border border-warm-200 text-left hover:bg-warm-100 transition-colors"
                >
                  <span className={cn('text-sm', reason ? 'text-warm-900' : 'text-warm-400')}>
                    {reason
                      ? REFUND_REASONS.find((r) => r.key === reason)?.label
                      : '请选择退款原因'}
                  </span>
                  <ChevronDown
                    size={18}
                    className={cn(
                      'text-warm-400 transition-transform',
                      reasonOpen && 'rotate-180',
                    )}
                  />
                </button>
                {reasonOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-card border border-warm-100 overflow-hidden z-20">
                    {REFUND_REASONS.map((r) => (
                      <button
                        key={r.key}
                        onClick={() => {
                          setReason(r.key);
                          setReasonOpen(false);
                        }}
                        className={cn(
                          'w-full px-4 py-3 text-left text-sm flex items-center justify-between hover:bg-warm-50 transition-colors',
                          reason === r.key ? 'bg-primary-50 text-primary-600' : 'text-warm-700',
                        )}
                      >
                        {r.label}
                        {reason === r.key && <Check size={16} className="text-primary-500" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-warm-100 shadow-soft">
              <p className="text-sm font-bold text-warm-800 mb-3">问题描述</p>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="请详细描述问题情况，以便我们更好地为您处理..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-warm-50 border border-warm-200 text-sm text-warm-900 placeholder:text-warm-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all resize-none"
                maxLength={500}
              />
              <div className="flex justify-end mt-1.5">
                <span className="text-[11px] text-warm-400">{description.length}/500</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-warm-100 shadow-soft">
              <p className="text-sm font-bold text-warm-800 mb-3">
                上传凭证
                <span className="text-xs font-normal text-warm-400 ml-2">（最多3张）</span>
              </p>
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden bg-warm-50 border border-warm-100"
                  >
                    <img
                      src={img}
                      alt={`凭证${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                {images.length < 3 && (
                  <button
                    onClick={handleAddImage}
                    className="aspect-square rounded-xl border-2 border-dashed border-warm-200 bg-warm-50/50 flex flex-col items-center justify-center gap-1 text-warm-400 hover:border-primary-300 hover:bg-primary-50/30 hover:text-primary-500 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-white border border-warm-200 flex items-center justify-center">
                      <Plus size={14} strokeWidth={2.5} />
                    </div>
                    <span className="text-[10px] font-medium">上传图片</span>
                  </button>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 p-2.5 bg-yellow-50 rounded-xl border border-yellow-100">
                <ImageIcon size={14} className="text-yellow-600 flex-shrink-0" />
                <p className="text-[11px] text-yellow-700 leading-snug">
                  建议拍摄商品问题细节照片，帮助加快审核速度
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-2xl border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-warm-500 mb-0.5">预计退款金额</p>
                  <p className="text-2xl font-black text-red-500">
                    {formatMoney(Number(refundAmount.toFixed(2)))}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-warm-400">退款至</p>
                  <p className="text-xs font-medium text-warm-700">原支付账户</p>
                  <p className="text-[10px] text-warm-400">1-3个工作日到账</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-warm-100 z-30 px-4 py-3">
          <button
            onClick={handleSubmit}
            disabled={submitting || !order}
            className={cn(
              'w-full py-3.5 font-bold rounded-2xl shadow-soft transition-all text-base',
              submitting || !order
                ? 'bg-warm-300 text-warm-500 cursor-not-allowed'
                : 'bg-primary-500 text-white hover:bg-primary-600 active:scale-[0.98]',
            )}
          >
            {submitting ? '提交中...' : `提交退款申请 (${formatMoney(Number(refundAmount.toFixed(2)))})`}
          </button>
        </div>
      </div>
    </div>
  );
}
