import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, CartItem, Product, Order, GroupBuy } from '@shared/types';

const defaultUser: User = {
  id: 'u_demo_leader_1',
  role: 'leader',
  name: '张团长',
  phone: '138****8888',
  community: '阳光花园小区',
};

interface AppState {
  currentUser: User | null;
  currentRole: UserRole | null;
  currentGroupBuy: GroupBuy | null;
  activeGroupBuyId: string | null;
  cart: CartItem[];
  userOrders: Order[];

  setCurrentUser: (user: User | null) => void;
  setCurrentRole: (role: UserRole) => void;
  setCurrentGroupBuy: (gb: GroupBuy | null) => void;
  setActiveGroupBuyId: (id: string | null) => void;

  addToCart: (product: Product, groupBuyId: string, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  logout: () => void;

  getCartItem: (productId: string) => CartItem | undefined;
  getCartTotalCount: () => number;
  getCartTotalAmount: () => number;
  setUserOrders: (orders: Order[]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: defaultUser,
      currentRole: defaultUser.role,
      currentGroupBuy: null,
      activeGroupBuyId: null,
      cart: [],
      userOrders: [],

      setCurrentUser: (user) => {
        set({
          currentUser: user,
          currentRole: user ? user.role : null,
        });
      },

      setCurrentRole: (role) => {
        const { currentUser } = get();
        const roleUsers: Record<UserRole, User> = {
          supplier: {
            id: 'u_demo_supplier_1',
            role: 'supplier',
            name: '李供应商',
            phone: '139****6666',
          },
          leader: {
            id: 'u_demo_leader_1',
            role: 'leader',
            name: '张团长',
            phone: '138****8888',
            community: '阳光花园小区',
          },
          resident: {
            id: 'u_demo_resident_1',
            role: 'resident',
            name: '王居民',
            phone: '137****9999',
            community: '阳光花园小区',
          },
        };
        set({
          currentRole: role,
          currentUser: roleUsers[role] || currentUser,
        });
      },

      setCurrentGroupBuy: (gb) => set({ currentGroupBuy: gb }),
      setActiveGroupBuyId: (id) => set({ activeGroupBuyId: id }),

      addToCart: (product, groupBuyId, qty = 1) => {
        const { cart } = get();
        const exist = cart.find(
          (i) => i.productId === product.id && i.groupBuyId === groupBuyId,
        );
        if (exist) {
          set({
            cart: cart.map((i) =>
              i.productId === product.id && i.groupBuyId === groupBuyId
                ? { ...i, quantity: Math.max(i.quantity + qty, product.minOrderQty) }
                : i,
            ),
          });
        } else {
          set({
            cart: [
              ...cart,
              {
                productId: product.id,
                quantity: Math.max(qty, product.minOrderQty),
                unitPrice: product.groupPrice,
                productName: product.name,
                productImage: product.image,
                groupBuyId,
                unit: product.unit,
              },
            ],
          });
        }
      },

      removeFromCart: (productId) => {
        set({
          cart: get().cart.filter((i) => i.productId !== productId),
        });
      },

      updateCartQty: (productId, qty) => {
        const item = get().cart.find((i) => i.productId === productId);
        if (!item) return;
        if (qty <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.productId === productId ? { ...i, quantity: qty } : i,
          ),
        });
      },

      updateCartQuantity: (productId, qty) => {
        get().updateCartQty(productId, qty);
      },

      clearCart: () => set({ cart: [] }),

      logout: () => {
        set({
          currentUser: null,
          currentRole: null,
          cart: [],
        });
      },

      getCartItem: (productId) => {
        return get().cart.find((i) => i.productId === productId);
      },

      getCartTotalCount: () => {
        return get().cart.reduce((sum, item) => sum + item.quantity, 0);
      },

      getCartTotalAmount: () => {
        const { cart } = get();
        return cart.reduce(
          (sum, item) => sum + Number((item.unitPrice * item.quantity).toFixed(2)),
          0,
        );
      },

      setUserOrders: (orders) => set({ userOrders: orders }),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        currentRole: state.currentRole,
        cart: state.cart,
        activeGroupBuyId: state.activeGroupBuyId,
      }),
    },
  ),
);
