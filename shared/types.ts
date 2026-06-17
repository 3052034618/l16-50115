export type UserRole = 'supplier' | 'leader' | 'resident';

export type ProductCategory =
  | '生鲜水果'
  | '蔬菜蛋品'
  | '肉禽水产'
  | '粮油调味'
  | '日用百货'
  | '零食饮料';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  avatar?: string;
  community?: string;
}

export interface Product {
  id: string;
  supplierId: string;
  supplierName?: string;
  name: string;
  category: ProductCategory;
  image: string;
  description: string;
  unit: string;
  originalPrice: number;
  groupPrice: number;
  minOrderQty: number;
  stock: number;
  specs?: string[];
  createdAt: string;
  purchaseCount: number;
}

export type GroupBuyStatus =
  | 'recruiting'
  | 'closed'
  | 'supplier_shipped'
  | 'delivered'
  | 'completed'
  | 'archived';

export interface GroupBuy {
  id: string;
  leaderId: string;
  leaderName?: string;
  community: string;
  pickupAddress: string;
  pickupTime: string;
  deadline: string;
  status: GroupBuyStatus;
  productIds: string[];
  commissionRate: number;
  createdAt: string;
  shareCode: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  unit: string;
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'picked'
  | 'refunding'
  | 'refunded'
  | 'cancelled';

export interface Order {
  id: string;
  groupBuyId: string;
  groupBuyName?: string;
  userId: string;
  userName: string;
  userPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  previousStatus?: OrderStatus;
  pickupCode: string;
  pickedAt?: string;
  paidAt: string;
  createdAt: string;
  reminderSent?: boolean;
}

export type RefundStatus =
  | 'pending_leader'
  | 'pending_supplier'
  | 'approved'
  | 'rejected';

export interface RefundRequest {
  id: string;
  orderId: string;
  userId: string;
  userName?: string;
  productId?: string;
  productName?: string;
  reason: string;
  images?: string[];
  amount: number;
  status: RefundStatus;
  createdAt: string;
  processedAt?: string;
  processNote?: string;
}

export interface Commission {
  id: string;
  leaderId: string;
  groupBuyId: string;
  groupBuyName?: string;
  orderId: string;
  amount: number;
  rate: number;
  settled: boolean;
  createdAt: string;
}

export interface CategoryStat {
  category: ProductCategory;
  sales: number;
  orders: number;
}

export interface TopProduct {
  productId: string;
  name: string;
  image: string;
  category: ProductCategory;
  repurchaseRate: number;
  sales: number;
  orderCount: number;
}

export interface SalesTrendPoint {
  date: string;
  amount: number;
  orders: number;
}

export interface Analytics {
  totalSales: number;
  totalOrders: number;
  totalGroupBuys: number;
  categoryStats: CategoryStat[];
  topProducts: TopProduct[];
  salesTrend: SalesTrendPoint[];
  recommendedProducts: TopProduct[];
}

export interface GroupBuySummary {
  groupBuyId: string;
  groupBuyName: string;
  community: string;
  items: {
    productId: string;
    productName: string;
    productImage: string;
    totalQuantity: number;
    unit: string;
    totalAmount: number;
  }[];
  orderCount: number;
  totalAmount: number;
}

export interface FinanceOverview {
  totalCommission: number;
  settledCommission: number;
  pendingCommission: number;
  monthlyCommission: { month: string; amount: number }[];
  commissions: Commission[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  productName: string;
  productImage: string;
  groupBuyId: string;
  unit: string;
}
