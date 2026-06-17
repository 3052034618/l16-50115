import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Home as HomeIcon,
  ClipboardList,
  User,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Product, CartItem as CartItemType } from '@shared/types';
import { formatMoney } from '@shared/utils';
import { api } from '@/lib/apiClient';

interface CartRowProps {
  item: CartItemType;
  product: Product;
}

function CartRow({ item, product }: CartRowProps) {
  const updateCartQuantity = useAppStore((s) => s.updateCartQuantity);
  const removeFromCart = useAppStore((s) => s.removeFromCart);

  return (
    <div className="flex gap-3 p-3 bg-white rounded-2xl border border-warm-100 shadow-soft">
      <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-warm-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <h3 className="text-sm font-semibold text-warm-900 line-clamp-2 leading-snug mb-1">
          {product.name}
        </h3>
        <div className="mb-auto">
          <span className="text-[11px] text-warm-500">{product.category}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-black text-primary-500">
              {formatMoney(product.groupPrice)}
            </span>
            <span className="text-[10px] text-warm-400">/{product.unit}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (item.quantity <= product.minOrderQty) {
                  if (confirm(`至少购买 ${product.minOrderQty}${product.unit}，是否移除？`)) {
                    removeFromCart(product.id);
                  }
                  return;
                }
                updateCartQuantity(product.id, item.quantity - 1);
              }}
              className="w-7 h-7 rounded-full bg-warm-100 flex items-center justify-center text-warm-700 hover:bg-warm-200 active:scale-95 transition-all"
            >
              <Minus size={14} strokeWidth={3} />
            </button>
            <span className="text-sm font-bold text-warm-900 min-w-[24px] text-center tabular-nums">
              {item.quantity}
            </span>
            <button
              onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
              className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-soft hover:bg-primary-600 active:scale-95 transition-all"
            >
              <Plus size={14} strokeWidth={3} />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-warm-50">
          <div className="text-[11px] text-warm-500">
            小计 <span className="text-warm-700 font-semibold">{formatMoney(Number((product.groupPrice * item.quantity).toFixed(2)))}</span>
          </div>
          <button
            onClick={() => removeFromCart(product.id)}
            className="text-[11px] text-warm-400 hover:text-red-500 flex items-center gap-0.5 transition-colors"
          >
            <Trash2 size={12} />
            删除
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Cart() {
  const navigate = useNavigate();
  const { groupId = 'gb1' } = useParams<{ groupId?: string }>();
  const cart = useAppStore((s) => s.cart);
  const cartProducts = useAppStore((s) => s.cartProducts);
  const getCartTotalCount = useAppStore((s) => s.getCartTotalCount);
  const getCartTotalAmount = useAppStore((s) => s.getCartTotalAmount);
  const clearCart = useAppStore((s) => s.clearCart);
  const currentUser = useAppStore((s) => s.currentUser);
  const setUserOrders = useAppStore((s) => s.setUserOrders);
  const [products, setProducts] = useState<Product[]>(cartProducts);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cartProducts.length === 0 && cart.length > 0) {
      api.products.list().then((prods) => {
        setProducts(prods);
      });
    } else {
      setProducts(cartProducts);
    }
  }, [cartProducts, cart.length]);

  const totalCount = getCartTotalCount();
  const totalAmount = getCartTotalAmount();

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { item, product } : null;
    })
    .filter(Boolean) as { item: CartItemType; product: Product }[];

  const handleSubmitOrder = async () => {
    if (enrichedItems.length === 0 || !currentUser) return;
    setSubmitting(true);
    try {
      const orderItems = enrichedItems.map(({ item, product }) => ({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        unitPrice: product.groupPrice,
        quantity: item.quantity,
        subtotal: Number((product.groupPrice * item.quantity).toFixed(2)),
        unit: product.unit,
      }));
      const newOrder = await api.orders.create({
        groupBuyId: groupId,
        userId: currentUser.id,
        userName: currentUser.name,
        userPhone: currentUser.phone,
        items: orderItems,
        totalAmount: Number(totalAmount.toFixed(2)),
      });
      clearCart();
      alert(`下单成功！取货码：${newOrder.pickupCode}`);
      const myOrders = await api.orders.list(currentUser.id);
      setUserOrders(myOrders);
      navigate('/u/orders');
    } catch (e) {
      alert('下单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-[430px] mx-auto bg-white min-h-screen shadow-xl relative pb-36">
        <div className="sticky top-0 z-30 bg-white border-b border-warm-100">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full bg-warm-100 flex items-center justify-center text-warm-700 hover:bg-warm-200 active:scale-95 transition-all"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-lg font-bold text-warm-900">购物车</h1>
            {totalCount > 0 && (
              <span className="text-xs text-warm-500">共 {totalCount} 件</span>
            )}
          </div>
        </div>

        {enrichedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 px-6">
            <div className="w-28 h-28 rounded-full bg-warm-100 flex items-center justify-center mb-5">
              <ShoppingCart size={48} className="text-warm-300" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-bold text-warm-700 mb-2">购物车是空的</h3>
            <p className="text-sm text-warm-500 text-center mb-6">
              快去挑选新鲜好物吧～
            </p>
            <button
              onClick={() => navigate(`/u/${groupId}`)}
              className="px-8 py-3 bg-primary-500 text-white font-semibold rounded-2xl shadow-soft hover:bg-primary-600 active:scale-95 transition-all"
            >
              去逛逛
            </button>
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {enrichedItems.map(({ item, product }) => (
              <CartRow key={product.id} item={item} product={product} />
            ))}
          </div>
        )}

        {enrichedItems.length > 0 && (
          <div className="fixed bottom-14 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-warm-100 z-30">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-baseline gap-1">
                <span className="text-sm text-warm-600">合计</span>
                <span className="text-2xl font-black text-primary-500">
                  {formatMoney(Number(totalAmount.toFixed(2)))}
                </span>
              </div>
              <button
                onClick={handleSubmitOrder}
                disabled={submitting}
                className={cn(
                  'px-7 py-3 font-bold rounded-2xl shadow-soft transition-all text-base',
                  submitting
                    ? 'bg-warm-300 text-warm-500 cursor-not-allowed'
                    : 'bg-primary-500 text-white hover:bg-primary-600 active:scale-95',
                )}
              >
                {submitting ? '提交中...' : `提交订单 (${totalCount})`}
              </button>
            </div>
          </div>
        )}

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-warm-100 z-30">
          <div className="grid grid-cols-4 py-2">
            {[
              { icon: HomeIcon, label: '首页', active: false, path: `/u/${groupId}` },
              { icon: ClipboardList, label: '订单', active: false, path: '/u/orders' },
              { icon: User, label: '我的', active: false, path: '/u/orders' },
            ].map((it, i) => (
              <button
                key={i}
                onClick={() => navigate(it.path)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1 transition-colors',
                  it.active ? 'text-primary-500' : 'text-warm-500',
                )}
              >
                <it.icon size={20} strokeWidth={it.active ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{it.label}</span>
              </button>
            ))}
            <button
              onClick={() => navigate('/u/cart')}
              className="flex flex-col items-center gap-0.5 py-1 text-primary-500 relative"
            >
              <ShoppingCart size={20} strokeWidth={2.5} />
              {totalCount > 0 && (
                <span className="absolute top-0 left-1/2 translate-x-2 min-w-[14px] h-[14px] px-0.5 bg-primary-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {totalCount > 9 ? '9+' : totalCount}
                </span>
              )}
              <span className="text-[10px] font-medium">购物车</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
