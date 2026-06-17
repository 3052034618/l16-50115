import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  ShoppingCart,
  Plus,
  Minus,
  X,
  User,
  Home as HomeIcon,
  ClipboardList,
} from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { GroupBuy, Product, ProductCategory } from '@shared/types';
import { formatMoney } from '@shared/utils';

const CATEGORY_TABS: { key: '全部' | ProductCategory; label: string }[] = [
  { key: '全部', label: '全部' },
  { key: '生鲜水果', label: '生鲜' },
  { key: '蔬菜蛋品', label: '蔬菜' },
  { key: '肉禽水产', label: '肉禽' },
  { key: '粮油调味', label: '粮油' },
  { key: '日用百货', label: '日用' },
  { key: '零食饮料', label: '零食' },
];

function useCountdown(deadline?: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!deadline) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const target = new Date(deadline).getTime();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function TimeDigit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center gap-0.5">
      <span className="bg-warm-900 text-white text-xs font-bold px-1.5 py-0.5 rounded-md min-w-[22px] text-center tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
      {label && <span className="text-[10px] text-warm-600 font-medium">{label}</span>}
    </div>
  );
}

interface ProductCardProps {
  product: Product;
  groupId: string;
  onOpenDetail: (p: Product) => void;
}

function ProductCard({ product, groupId, onOpenDetail }: ProductCardProps) {
  const addToCart = useAppStore((s) => s.addToCart);
  const updateCartQuantity = useAppStore((s) => s.updateCartQuantity);
  const getCartItem = useAppStore((s) => s.getCartItem);
  const cartItem = getCartItem(product.id);
  const qty = cartItem?.quantity || 0;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-soft border border-warm-100 flex flex-col">
      <div
        className="relative aspect-square overflow-hidden cursor-pointer bg-warm-50"
        onClick={() => onOpenDetail(product)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 bg-primary-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          团购
        </div>
      </div>
      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-1 mb-1">
          <h3
            className="text-sm font-semibold text-warm-900 line-clamp-2 leading-snug cursor-pointer"
            onClick={() => onOpenDetail(product)}
          >
            {product.name}
          </h3>
        </div>
        <div className="mb-2">
          <span className="tag bg-secondary-50 text-secondary-700 text-[10px]">
            {product.category}
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 mb-1">
          <span className="text-xl font-black text-primary-500">
            {formatMoney(product.groupPrice)}
          </span>
          <span className="text-xs text-warm-400 line-through">
            {formatMoney(product.originalPrice)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-warm-500 mb-3">
          <span>已售 {product.purchaseCount} 件</span>
          <span>{product.minOrderQty}{product.unit}起购</span>
        </div>
        <div className="mt-auto flex items-center justify-end">
          {qty > 0 ? (
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateCartQuantity(product.id, qty - 1);
                }}
                className="w-7 h-7 rounded-full bg-warm-100 flex items-center justify-center text-warm-700 hover:bg-warm-200 active:scale-95 transition-all"
              >
                <Minus size={14} strokeWidth={3} />
              </button>
              <span className="text-sm font-bold text-warm-900 min-w-[20px] text-center tabular-nums">
                {qty}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product, groupId, 1);
                }}
                className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-soft hover:bg-primary-600 active:scale-95 transition-all"
              >
                <Plus size={14} strokeWidth={3} />
              </button>
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product, groupId, product.minOrderQty);
              }}
              className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-soft hover:bg-primary-600 active:scale-95 transition-all"
            >
              <Plus size={16} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface DetailModalProps {
  product: Product | null;
  groupId: string;
  onClose: () => void;
}

function DetailModal({ product, groupId, onClose }: DetailModalProps) {
  const addToCart = useAppStore((s) => s.addToCart);
  const updateCartQuantity = useAppStore((s) => s.updateCartQuantity);
  const getCartItem = useAppStore((s) => s.getCartItem);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      const existing = getCartItem(product.id);
      setQty(existing?.quantity || product.minOrderQty);
    }
  }, [product, getCartItem]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 animate-[fadeInUp_0.3s_ease-out]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto scrollbar-hide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <img
            src={product.image}
            alt={product.name}
            className="w-full aspect-square object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white hover:bg-black/70 active:scale-95 transition-all"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5">
          <div className="flex items-start gap-2 mb-2">
            <span className="tag bg-primary-50 text-primary-600 text-[11px]">
              {product.category}
            </span>
            <span className="tag bg-warm-100 text-warm-600 text-[11px]">
              已售 {product.purchaseCount}
            </span>
          </div>
          <h2 className="text-xl font-bold text-warm-900 mb-2 leading-tight">
            {product.name}
          </h2>
          <p className="text-sm text-warm-500 mb-4 leading-relaxed">
            {product.description}
          </p>
          {product.specs && product.specs.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-semibold text-warm-700 mb-2">规格选择</p>
              <div className="flex flex-wrap gap-2">
                {product.specs.map((spec) => (
                  <span
                    key={spec}
                    className="px-3 py-1.5 rounded-xl border border-warm-200 bg-warm-50 text-sm text-warm-700"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-2xl font-black text-primary-500">
              {formatMoney(product.groupPrice)}
            </span>
            <span className="text-sm text-warm-400">/{product.unit}</span>
            <span className="text-sm text-warm-400 line-through">
              {formatMoney(product.originalPrice)}
            </span>
          </div>
          <div className="flex items-center justify-between mb-6 p-3 bg-warm-50 rounded-2xl">
            <span className="text-sm font-medium text-warm-700">购买数量</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQty((q) => Math.max(product.minOrderQty, q - 1))}
                className="w-9 h-9 rounded-full bg-white border border-warm-200 flex items-center justify-center text-warm-700 hover:bg-warm-100 active:scale-95 transition-all"
              >
                <Minus size={16} strokeWidth={2.5} />
              </button>
              <span className="text-lg font-bold text-warm-900 min-w-[32px] text-center tabular-nums">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-white hover:bg-primary-600 active:scale-95 transition-all"
              >
                <Plus size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
          <button
            onClick={() => {
              const existing = getCartItem(product.id);
              if (existing) {
                updateCartQuantity(product.id, qty);
              } else {
                addToCart(product, groupId, qty);
              }
              onClose();
            }}
            className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-2xl shadow-soft hover:bg-primary-600 active:scale-[0.98] transition-all text-base"
          >
            加入购物车 · {formatMoney(Number((product.groupPrice * qty).toFixed(2)))}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GroupBuyHome() {
  const { groupId = 'gb1' } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [groupBuy, setGroupBuy] = useState<GroupBuy | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState<string>('全部');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const getCartTotalCount = useAppStore((s) => s.getCartTotalCount);
  const setActiveGroupBuyId = useAppStore((s) => s.setActiveGroupBuyId);
  const currentUser = useAppStore((s) => s.currentUser);
  const cartCount = getCartTotalCount();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [gb, prods] = await Promise.all([
          apiClient.get<GroupBuy>(`/group-buys/${groupId}`),
          apiClient.get<Product[]>('/products'),
        ]);
        setGroupBuy(gb);
        setActiveGroupBuyId(groupId);
        const gbProducts = prods.filter((p: Product) =>
          gb.productIds?.includes(p.id),
        );
        setProducts(gbProducts.length > 0 ? gbProducts : prods);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [groupId, setActiveGroupBuyId]);

  const countdown = useCountdown(groupBuy?.deadline);

  const filteredProducts = useMemo(() => {
    if (activeCat === '全部') return products;
    return products.filter((p) => p.category === activeCat);
  }, [products, activeCat]);

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-[430px] mx-auto bg-white min-h-screen shadow-xl relative pb-20">
        <div className="sticky top-0 z-30 bg-white">
          <div className="p-4 bg-gradient-to-br from-primary-500 to-primary-600 text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur overflow-hidden ring-2 ring-white/40">
                  {groupBuy?.leaderName ? (
                    <img
                      src={`https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=${encodeURIComponent(groupBuy.leaderName + '头像')}`}
                      alt={groupBuy.leaderName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User size={20} />
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-secondary-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-[8px] font-bold">团</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold truncate">
                    {groupBuy?.leaderName || '王团长'}
                  </h2>
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">
                    认证团长
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-white/80 mt-0.5">
                  <MapPin size={11} />
                  <span className="truncate">{groupBuy?.community || '阳光花园小区'}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1 bg-black/25 backdrop-blur px-2.5 py-1.5 rounded-full">
                  <Clock size={11} className="text-yellow-300" />
                  <span className="text-[10px] font-medium">距截单</span>
                  <TimeDigit value={countdown.days} label="天" />
                  <TimeDigit value={countdown.hours} label="时" />
                  <TimeDigit value={countdown.minutes} label="分" />
                  <TimeDigit value={countdown.seconds} label="" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 bg-secondary-50 border-b border-secondary-100">
            <MapPin size={14} className="text-secondary-600 flex-shrink-0" />
            <div className="flex-1 min-w-0 text-xs">
              <span className="text-warm-700 font-medium">取货：</span>
              <span className="text-warm-600">
                {groupBuy?.pickupTime?.slice(5, 10) || '次日 18:00'} · {groupBuy?.pickupAddress || '3号楼1单元101室'}
              </span>
            </div>
          </div>

          <div className="flex gap-1 px-3 py-2.5 overflow-x-auto scrollbar-hide border-b border-warm-100">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCat(cat.key)}
                className={cn(
                  'flex-shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                  activeCat === cat.key
                    ? 'bg-primary-500 text-white shadow-soft'
                    : 'bg-warm-100 text-warm-600 hover:bg-warm-200',
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3">
          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                  <div className="aspect-square bg-warm-100" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-warm-100 rounded w-3/4" />
                    <div className="h-3 bg-warm-100 rounded w-1/2" />
                    <div className="h-5 bg-warm-100 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center">
              <div className="text-5xl mb-3">🛒</div>
              <p className="text-warm-500 text-sm">该分类暂无商品</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  groupId={groupId}
                  onOpenDetail={setDetailProduct}
                />
              ))}
            </div>
          )}
        </div>

        {cartCount > 0 && (
          <button
            onClick={() => navigate('/u/cart')}
            className="fixed right-[max(1rem,calc(50%-215px+1rem))] bottom-24 z-40 w-14 h-14 rounded-full bg-primary-500 text-white shadow-hover flex items-center justify-center hover:bg-primary-600 active:scale-95 transition-all animate-bounce-slow"
          >
            <ShoppingCart size={24} strokeWidth={2.2} />
            <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 bg-yellow-400 text-warm-900 text-xs font-black rounded-full flex items-center justify-center border-2 border-white shadow-soft tabular-nums">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          </button>
        )}

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-warm-100 z-30">
          <div className="grid grid-cols-4 py-2">
            {[
              { icon: HomeIcon, label: '首页', active: true, path: `/u/${groupId}` },
              { icon: ClipboardList, label: '订单', active: false, path: '/u/orders' },
              { icon: User, label: '我的', active: false, path: '/u/orders' },
            ].map((item, i) => (
              <button
                key={i}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1 transition-colors',
                  item.active ? 'text-primary-500' : 'text-warm-500',
                )}
              >
                <item.icon size={20} strokeWidth={item.active ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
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

        <DetailModal
          product={detailProduct}
          groupId={groupId}
          onClose={() => setDetailProduct(null)}
        />
      </div>
    </div>
  );
}
