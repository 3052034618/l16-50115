# 社区团购组织与配送管理平台 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["React 18 + TypeScript"] --> B["供应商管理后台"]
        A --> C["团长管理后台"]
        A --> D["居民用户端 (H5)"]
        A --> E["数据统计看板"]
    end
    
    subgraph "路由与状态层"
        F["React Router v6"]
        G["Zustand 状态管理"]
        H["Lucide React 图标"]
        I["Tailwind CSS 样式"]
    end
    
    subgraph "后端层 (Backend)"
        J["Express.js 4 + TypeScript"]
        K["RESTful API 接口"]
        L["Mock 数据服务 (JSON)"]
        M["业务逻辑中间件"]
    end
    
    subgraph "数据层 (Data)"
        N["内存数据存储"]
        O["Mock JSON 数据集"]
    end
    
    B & C & D & E --> F & G & H & I
    F & G & H & I --> J
    J --> K & L & M
    K & L & M --> N & O
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: Tailwind CSS@3 + CSS 变量主题系统
- **路由管理**: React Router DOM@6
- **状态管理**: Zustand@4
- **图表库**: Recharts（数据可视化）
- **图标库**: Lucide React
- **后端框架**: Express@4 + TypeScript (ESM)
- **数据方案**: Mock 内存数据 + JSON 种子数据
- **初始化工具**: vite-init

## 3. 路由定义

| 路由 | 角色 | 用途 |
|------|------|------|
| `/` | 全部 | 角色选择首页 |
| `/supplier/dashboard` | 供应商 | 供应商仪表盘概览 |
| `/supplier/products` | 供应商 | 商品管理（增删改查） |
| `/supplier/orders` | 供应商 | 订单汇总与发货管理 |
| `/supplier/refunds` | 供应商 | 退款处理 |
| `/leader/dashboard` | 团长 | 团长仪表盘与待办 |
| `/leader/group-buy` | 团长 | 团购活动管理 |
| `/leader/sorting/:groupId` | 团长 | 订单分拣页面 |
| `/leader/verify` | 团长 | 扫码核销页面 |
| `/leader/finance` | 团长 | 佣金与财务管理 |
| `/leader/refunds` | 团长 | 退款确认 |
| `/u/:groupId` | 居民用户 | 用户端团购首页 |
| `/u/cart` | 居民用户 | 购物车 |
| `/u/orders` | 居民用户 | 订单中心 |
| `/u/refund/:orderId` | 居民用户 | 退款申请页面 |
| `/analytics` | 全部（管理员视角） | 数据统计与智能推荐 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 用户角色
type UserRole = 'supplier' | 'leader' | 'resident';

// 用户
interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  avatar?: string;
  community?: string; // 团长所属小区
}

// 商品分类
type ProductCategory = '生鲜水果' | '蔬菜蛋品' | '肉禽水产' | '粮油调味' | '日用百货' | '零食饮料';

// 商品
interface Product {
  id: string;
  supplierId: string;
  name: string;
  category: ProductCategory;
  image: string;
  description: string;
  unit: string; // 单位：斤/个/盒
  originalPrice: number; // 市场价
  groupPrice: number; // 团购价
  minOrderQty: number; // 起购量
  stock: number;
  specs?: string[];
  createdAt: string;
  purchaseCount: number; // 历史购买次数（用于复购率统计）
}

// 团购活动
interface GroupBuy {
  id: string;
  leaderId: string;
  community: string;
  pickupAddress: string;
  pickupTime: string;
  deadline: string; // 截单时间
  status: 'recruiting' | 'closed' | 'supplier_shipped' | 'delivered' | 'completed' | 'archived';
  productIds: string[];
  commissionRate: number; // 佣金比例
  createdAt: string;
  shareCode: string; // 分享码
}

// 订单子项
interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

// 订单
interface Order {
  id: string;
  groupBuyId: string;
  userId: string;
  userName: string;
  userPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending_payment' | 'paid' | 'picked' | 'refunding' | 'refunded' | 'cancelled';
  pickupCode: string; // 取货码
  pickedAt?: string;
  paidAt: string;
  createdAt: string;
  reminderSent?: boolean; // 是否已发送超时提醒
}

// 退款申请
interface RefundRequest {
  id: string;
  orderId: string;
  userId: string;
  productId?: string; // 单项退款或整单退款
  reason: string;
  images?: string[];
  amount: number;
  status: 'pending_leader' | 'pending_supplier' | 'approved' | 'rejected';
  createdAt: string;
  processedAt?: string;
  processNote?: string;
}

// 佣金记录
interface Commission {
  id: string;
  leaderId: string;
  groupBuyId: string;
  orderId: string;
  amount: number;
  rate: number;
  settled: boolean;
  createdAt: string;
}

// 数据统计
interface Analytics {
  totalSales: number;
  totalOrders: number;
  categoryStats: Record<ProductCategory, { sales: number; orders: number }>;
  topProducts: { productId: string; name: string; repurchaseRate: number; sales: number }[];
  salesTrend: { date: string; amount: number; orders: number }[];
}
```

### 4.2 RESTful API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/products` | 获取商品列表（支持按供应商/分类筛选） |
| POST | `/api/products` | 新增商品 |
| PUT | `/api/products/:id` | 更新商品 |
| DELETE | `/api/products/:id` | 删除商品 |
| GET | `/api/group-buys` | 获取团购活动列表 |
| POST | `/api/group-buys` | 创建团购活动 |
| GET | `/api/group-buys/:id` | 获取团购活动详情 |
| GET | `/api/group-buys/:id/orders` | 获取活动订单列表 |
| GET | `/api/group-buys/:id/summary` | 获取活动订单汇总（供应商备货用） |
| PATCH | `/api/group-buys/:id/status` | 更新活动状态（截单/发货/送达等） |
| POST | `/api/group-buys/:id/notify-pickup` | 批量通知取货 |
| GET | `/api/orders` | 获取订单列表（按用户/团长/活动筛选） |
| POST | `/api/orders` | 创建订单（下单） |
| PATCH | `/api/orders/:id/verify` | 扫码核销取货 |
| GET | `/api/refunds` | 获取退款申请列表 |
| POST | `/api/refunds` | 提交退款申请 |
| PATCH | `/api/refunds/:id/approve` | 审核通过退款 |
| PATCH | `/api/refunds/:id/reject` | 驳回退款申请 |
| GET | `/api/leader/finance` | 团长财务概览 |
| GET | `/api/analytics` | 获取数据统计与推荐 |
| GET | `/api/users/:id` | 获取用户信息 |

## 5. 服务器架构图

```mermaid
graph TD
    subgraph "Express 应用"
        A["app.ts 入口"] --> B["CORS / JSON 中间件"]
        B --> C["路由层 (Routers)"]
    end
    
    subgraph "路由层"
        C --> R1["productRouter"]
        C --> R2["groupBuyRouter"]
        C --> R3["orderRouter"]
        C --> R4["refundRouter"]
        C --> R5["analyticsRouter"]
        C --> R6["userRouter"]
    end
    
    subgraph "服务层 (Services)"
        R1 --> S1["ProductService"]
        R2 --> S2["GroupBuyService"]
        R3 --> S3["OrderService"]
        R4 --> S4["RefundService"]
        R5 --> S5["AnalyticsService"]
        R6 --> S6["UserService"]
    end
    
    subgraph "数据层 (Data)"
        S1 --> D["MockDataStore"]
        S2 --> D
        S3 --> D
        S4 --> D
        S5 --> D
        S6 --> D
    end
    
    subgraph "数据源"
        D --> F1["products.json"]
        D --> F2["users.json"]
        D --> F3["groupBuys.json"]
        D --> F4["orders.json"]
        D --> F5["refunds.json"]
    end
```

## 6. 数据模型

### 6.1 ER 关系图

```mermaid
erDiagram
    USER ||--o{ PRODUCT : "供应商 上传"
    USER ||--o{ GROUP_BUY : "团长 创建"
    USER ||--o{ ORDER : "居民 下单"
    USER ||--o{ COMMISSION : "团长 获得"
    PRODUCT }o--o{ GROUP_BUY : "包含"
    GROUP_BUY ||--o{ ORDER : "生成"
    ORDER ||--|{ ORDER_ITEM : "包含"
    ORDER ||--o{ REFUND_REQUEST : "发起"
    ORDER ||--|{ COMMISSION : "产生"
    PRODUCT }|--|| ORDER_ITEM : "引用"

    USER {
        string id PK
        string role
        string name
        string phone
        string community
    }
    
    PRODUCT {
        string id PK
        string supplierId FK
        string name
        string category
        decimal groupPrice
        decimal originalPrice
        int minOrderQty
        int purchaseCount
    }
    
    GROUP_BUY {
        string id PK
        string leaderId FK
        string community
        datetime deadline
        string status
        decimal commissionRate
        string shareCode
    }
    
    ORDER {
        string id PK
        string groupBuyId FK
        string userId FK
        decimal totalAmount
        string status
        string pickupCode
    }
    
    ORDER_ITEM {
        string id PK
        string orderId FK
        string productId FK
        int quantity
        decimal subtotal
    }
    
    REFUND_REQUEST {
        string id PK
        string orderId FK
        decimal amount
        string status
        string reason
    }
    
    COMMISSION {
        string id PK
        string leaderId FK
        string orderId FK
        decimal amount
        boolean settled
    }
```

### 6.2 初始种子数据要点

- **用户数据**: 2 个供应商、2 个团长、6 个居民用户
- **商品数据**: 15-20 个商品，覆盖 6 大分类，设置不同起购量和价格梯度
- **团购活动**: 2 个进行中（招募中）、2 个已截单备货中、3 个已完成历史存档
- **订单数据**: 每个活动 15-25 笔订单，部分已取货、部分待取、部分退款中
- **退款数据**: 3-5 条退款申请，覆盖不同状态
