import type {
  User,
  Product,
  GroupBuy,
  Order,
  OrderItem,
  RefundRequest,
  Commission,
  OrderStatus,
  GroupBuyStatus,
  RefundStatus,
  ProductCategory,
} from '../../shared/types';
import { generateId, generatePickupCode } from '../../shared/utils';

const IMG_BASE = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=';
const enc = (s: string) => encodeURIComponent(s);

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

function hoursFromNow(n: number): string {
  const d = new Date();
  d.setHours(d.getHours() + n);
  return d.toISOString();
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class MockDataStore {
  users: User[] = [];
  products: Product[] = [];
  groupBuys: GroupBuy[] = [];
  orders: Order[] = [];
  refunds: RefundRequest[] = [];
  commissions: Commission[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    this.seedUsers();
    this.seedProducts();
    this.seedGroupBuys();
    this.seedOrders();
    this.seedRefunds();
    this.seedCommissions();
  }

  private seedUsers() {
    this.users = [
      { id: 'sup1', role: 'supplier', name: '鲜果源供应链', phone: '13800000001', avatar: IMG_BASE + enc('水果供应商logo'), community: undefined },
      { id: 'sup2', role: 'supplier', name: '绿源农场直供', phone: '13800000002', avatar: IMG_BASE + enc('蔬菜农场供应商logo'), community: undefined },
      { id: 'ld1', role: 'leader', name: '王团长', phone: '13900000001', avatar: IMG_BASE + enc('中年女性团长头像'), community: '阳光花园小区' },
      { id: 'ld2', role: 'leader', name: '李团长', phone: '13900000002', avatar: IMG_BASE + enc('中年男性团长头像'), community: '幸福里社区' },
      { id: 'r1', role: 'resident', name: '张阿姨', phone: '13700000001', avatar: IMG_BASE + enc('和蔼阿姨头像'), community: '阳光花园小区' },
      { id: 'r2', role: 'resident', name: '刘姐', phone: '13700000002', avatar: IMG_BASE + enc('年轻女性头像'), community: '阳光花园小区' },
      { id: 'r3', role: 'resident', name: '陈大爷', phone: '13700000003', avatar: IMG_BASE + enc('慈祥老爷爷头像'), community: '阳光花园小区' },
      { id: 'r4', role: 'resident', name: '小赵', phone: '13700000004', avatar: IMG_BASE + enc('年轻上班族头像'), community: '幸福里社区' },
      { id: 'r5', role: 'resident', name: '孙女士', phone: '13700000005', avatar: IMG_BASE + enc('职场女性头像'), community: '幸福里社区' },
      { id: 'r6', role: 'resident', name: '周大哥', phone: '13700000006', avatar: IMG_BASE + enc('中年男性头像'), community: '幸福里社区' },
    ];
  }

  private seedProducts() {
    const supplierProducts: { name: string; category: ProductCategory; desc: string; unit: string; oPrice: number; gPrice: number; min: number; stock: number; prompt: string; specs?: string[] }[] = [
      { name: '新鲜丹东99草莓', category: '生鲜水果', desc: '丹东产地直发，牛奶99草莓，香甜多汁无空心', unit: '盒', oPrice: 58.00, gPrice: 39.90, min: 1, stock: 200, prompt: '新鲜丹东99草莓红草莓盒装水果', specs: ['中果2斤/盒', '大果2斤/盒'] },
      { name: '智利进口车厘子', category: '生鲜水果', desc: 'JJ级智利车厘子，果大核小，脆甜爽口', unit: '箱', oPrice: 198.00, gPrice: 138.00, min: 1, stock: 80, prompt: '智利进口车厘子大樱桃新鲜水果', specs: ['2斤装', '5斤装'] },
      { name: '广西沃柑', category: '生鲜水果', desc: '广西武鸣沃柑，皮薄汁多，甜度高', unit: '斤', oPrice: 8.80, gPrice: 5.99, min: 5, stock: 500, prompt: '广西沃柑新鲜柑橘蜜桔水果' },
      { name: '有机散养土鸡蛋', category: '蔬菜蛋品', desc: '农家散养土鸡蛋，天然谷物喂养，营养丰富', unit: '盒', oPrice: 38.00, gPrice: 26.80, min: 1, stock: 300, prompt: '有机散养土鸡蛋盒装农产品', specs: ['20枚/盒', '30枚/盒'] },
      { name: '山东沙瓤西红柿', category: '蔬菜蛋品', desc: '山东寿光沙瓤西红柿，自然成熟，口感沙甜', unit: '斤', oPrice: 7.80, gPrice: 4.99, min: 3, stock: 400, prompt: '山东沙瓤西红柿新鲜蔬菜番茄' },
      { name: '云南小黄瓜', category: '蔬菜蛋品', desc: '云南高原小黄瓜，清脆爽口，可生吃可凉拌', unit: '斤', oPrice: 9.90, gPrice: 6.50, min: 2, stock: 250, prompt: '云南小黄瓜新鲜蔬菜青瓜' },
      { name: '内蒙古羔羊腿', category: '肉禽水产', desc: '内蒙古锡林郭勒草原羔羊腿，肉质鲜嫩无膻味', unit: '只', oPrice: 168.00, gPrice: 118.00, min: 1, stock: 60, prompt: '内蒙古羔羊腿新鲜羊肉生鲜', specs: ['约3斤/只', '约4斤/只'] },
      { name: '散养土鸡', category: '肉禽水产', desc: '山林散养土鸡，生长周期180天以上，汤鲜味美', unit: '只', oPrice: 138.00, gPrice: 98.00, min: 1, stock: 80, prompt: '散养土鸡整鸡新鲜鸡肉生鲜' },
      { name: '舟山野生带鱼', category: '肉禽水产', desc: '舟山渔场野生带鱼，肉质细腻，刺少肉多', unit: '斤', oPrice: 45.00, gPrice: 29.90, min: 3, stock: 150, prompt: '舟山野生带鱼新鲜海鲜水产' },
      { name: '东北五常大米', category: '粮油调味', desc: '黑龙江五常稻花香2号，颗粒饱满，米香浓郁', unit: '袋', oPrice: 128.00, gPrice: 89.00, min: 1, stock: 200, prompt: '东北五常大米稻花香米袋装', specs: ['5kg/袋', '10kg/袋'] },
      { name: '金龙鱼菜籽油', category: '粮油调味', desc: '金龙鱼非转基因压榨菜籽油，地道川渝风味', unit: '桶', oPrice: 78.00, gPrice: 58.80, min: 1, stock: 150, prompt: '金龙鱼菜籽油桶装食用油' },
      { name: '山西老陈醋', category: '粮油调味', desc: '山西清徐五年陈酿老陈醋，醇厚酸香', unit: '瓶', oPrice: 32.00, gPrice: 22.80, min: 2, stock: 300, prompt: '山西老陈醋瓶装调味品' },
      { name: '心相印抽纸', category: '日用百货', desc: '心相印茶语抽纸，三层加厚，柔韧亲肤', unit: '提', oPrice: 48.00, gPrice: 32.80, min: 1, stock: 500, prompt: '心相印抽纸纸巾家庭装日用品', specs: ['3层120抽8包', '3层120抽24包'] },
      { name: '蓝月亮洗衣液', category: '日用百货', desc: '蓝月亮深层洁净洗衣液，低泡易漂，留香持久', unit: '瓶', oPrice: 58.00, gPrice: 39.90, min: 1, stock: 300, prompt: '蓝月亮洗衣液瓶装清洁日用品' },
      { name: '维达卷纸', category: '日用百货', desc: '维达超韧卷纸，四层加厚，不易破', unit: '提', oPrice: 42.00, gPrice: 28.80, min: 1, stock: 400, prompt: '维达卷纸卫生纸家庭装日用品' },
      { name: '三只松鼠坚果礼盒', category: '零食饮料', desc: '三只松鼠精选坚果礼盒，8种坚果搭配', unit: '盒', oPrice: 128.00, gPrice: 88.00, min: 1, stock: 200, prompt: '三只松鼠坚果礼盒零食大礼包' },
      { name: '农夫山泉饮用水', category: '零食饮料', desc: '农夫山泉天然矿泉水，优质水源地', unit: '箱', oPrice: 36.00, gPrice: 24.80, min: 1, stock: 600, prompt: '农夫山泉饮用水整箱饮料', specs: ['550ml*24瓶', '1.5L*12瓶'] },
      { name: '安慕希希腊酸奶', category: '零食饮料', desc: '安慕希希腊风味酸奶，浓郁醇厚，高蛋白', unit: '箱', oPrice: 68.00, gPrice: 48.80, min: 1, stock: 250, prompt: '安慕希希腊酸奶整箱牛奶饮品' },
    ];

    const suppliers = ['sup1', 'sup2'];
    this.products = supplierProducts.map((p, i) => {
      const id = 'prod' + (i + 1);
      const supplierId = i < 9 ? suppliers[0] : suppliers[1];
      const supplierName = supplierId === 'sup1' ? '鲜果源供应链' : '绿源农场直供';
      return {
        id,
        supplierId,
        supplierName,
        name: p.name,
        category: p.category,
        image: IMG_BASE + enc(p.prompt),
        description: p.desc,
        unit: p.unit,
        originalPrice: p.oPrice,
        groupPrice: p.gPrice,
        minOrderQty: p.min,
        stock: p.stock,
        specs: p.specs,
        createdAt: daysFromNow(-30 - Math.floor(Math.random() * 30)),
        purchaseCount: Math.floor(Math.random() * 500) + 50,
      } as Product;
    });
  }

  private seedGroupBuys() {
    const leaderConfigs = [
      { leaderId: 'ld1', leaderName: '王团长', community: '阳光花园小区', pickupAddress: '阳光花园3号楼1单元101室' },
      { leaderId: 'ld2', leaderName: '李团长', community: '幸福里社区', pickupAddress: '幸福里社区服务中心' },
    ];

    const statuses: { status: GroupBuyStatus; offsetDays: number; deadlineDays: number; pickupDays: number }[] = [
      { status: 'recruiting', offsetDays: -2, deadlineDays: 3, pickupDays: 5 },
      { status: 'recruiting', offsetDays: -1, deadlineDays: 4, pickupDays: 6 },
      { status: 'closed', offsetDays: -5, deadlineDays: 0, pickupDays: 2 },
      { status: 'closed', offsetDays: -6, deadlineDays: -1, pickupDays: 1 },
      { status: 'supplier_shipped', offsetDays: -8, deadlineDays: -3, pickupDays: -1 },
      { status: 'completed', offsetDays: -20, deadlineDays: -15, pickupDays: -13 },
      { status: 'archived', offsetDays: -45, deadlineDays: -40, pickupDays: -38 },
    ];

    const productIds = this.products.map(p => p.id);

    statuses.forEach((cfg, idx) => {
      const leaderCfg = leaderConfigs[idx % 2];
      const shuffled = [...productIds].sort(() => Math.random() - 0.5);
      const selectedProductIds = shuffled.slice(0, 6 + Math.floor(Math.random() * 4));

      this.groupBuys.push({
        id: 'gb' + (idx + 1),
        leaderId: leaderCfg.leaderId,
        leaderName: leaderCfg.leaderName,
        community: leaderCfg.community,
        pickupAddress: leaderCfg.pickupAddress,
        pickupTime: daysFromNow(cfg.pickupDays).slice(0, 10) + ' 18:00',
        deadline: daysFromNow(cfg.deadlineDays).slice(0, 10) + ' 12:00',
        status: cfg.status,
        productIds: selectedProductIds,
        commissionRate: 0.08 + (idx % 3) * 0.01,
        createdAt: daysFromNow(cfg.offsetDays),
        shareCode: 'SHARE' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      });
    });
  }

  private seedOrders() {
    const residentIds = this.users.filter(u => u.role === 'resident').map(u => u.id);
    const orderStatuses: OrderStatus[] = ['pending_payment', 'paid', 'picked', 'refunding', 'refunded', 'cancelled'];

    this.groupBuys.forEach(gb => {
      let orderCount = 18 + Math.floor(Math.random() * 8);

      const statusWeights: Record<string, OrderStatus[]> = {
        recruiting: ['pending_payment', 'paid', 'cancelled'],
        closed: ['paid', 'pending_payment', 'cancelled'],
        supplier_shipped: ['paid'],
        delivered: ['paid', 'picked'],
        completed: ['picked', 'paid', 'refunded'],
        archived: ['picked', 'refunded'],
      };
      const availableStatuses = statusWeights[gb.status] || ['paid'];

      for (let i = 0; i < orderCount; i++) {
        const userId = residentIds[Math.floor(Math.random() * residentIds.length)];
        const user = this.users.find(u => u.id === userId)!;
        const numItems = 1 + Math.floor(Math.random() * 4);
        const shuffledProdIds = [...gb.productIds].sort(() => Math.random() - 0.5);
        const selectedProdIds = shuffledProdIds.slice(0, numItems);

        const items: OrderItem[] = selectedProdIds.map(pid => {
          const prod = this.products.find(p => p.id === pid)!;
          const qty = prod.minOrderQty + Math.floor(Math.random() * 3);
          return {
            productId: prod.id,
            productName: prod.name,
            productImage: prod.image,
            unitPrice: prod.groupPrice,
            quantity: qty,
            subtotal: Number((prod.groupPrice * qty).toFixed(2)),
            unit: prod.unit,
          };
        });

        const totalAmount = Number(items.reduce((sum, it) => sum + it.subtotal, 0).toFixed(2));
        const status = randomChoice(availableStatuses);
        const createdAt = new Date(gb.createdAt);
        createdAt.setHours(createdAt.getHours() + Math.floor(Math.random() * 48));

        const order: Order = {
          id: 'ord' + generateId(),
          groupBuyId: gb.id,
          groupBuyName: `${gb.community}-${new Date(gb.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-')}团购`,
          userId,
          userName: user.name,
          userPhone: user.phone,
          items,
          totalAmount,
          status,
          pickupCode: generatePickupCode(),
          paidAt: status !== 'pending_payment' && status !== 'cancelled'
            ? hoursFromNow(-Math.floor(Math.random() * 240)).toString()
            : hoursFromNow(-Math.floor(Math.random() * 24)).toString(),
          createdAt: createdAt.toISOString(),
          reminderSent: status === 'picked' || Math.random() > 0.5,
        };

        if (status === 'picked') {
          order.pickedAt = hoursFromNow(-Math.floor(Math.random() * 72)).toString();
        }

        this.orders.push(order);
      }
    });
  }

  private seedRefunds() {
    const refundableOrders = this.orders.filter(o => o.status === 'picked' || o.status === 'paid').slice(0, 4);
    const reasons = [
      '商品与描述不符，质量有问题',
      '收到货时已经不新鲜了',
      '发错商品，需要退款',
      '商品包装破损，部分损坏',
    ];
    const statuses: RefundStatus[] = ['pending_leader', 'pending_supplier', 'approved', 'rejected'];

    refundableOrders.forEach((order, idx) => {
      const item = order.items[0];
      const orderUser = this.users.find(u => u.id === order.userId);
      this.refunds.push({
        id: 'ref' + generateId(),
        orderId: order.id,
        userId: order.userId,
        userName: orderUser?.name,
        productId: item?.productId,
        productName: item?.productName,
        reason: reasons[idx],
        images: idx % 2 === 0 ? [IMG_BASE + enc('破损商品照片退款凭证')] : undefined,
        amount: item?.subtotal || order.totalAmount,
        status: statuses[idx],
        createdAt: hoursFromNow(-Math.floor(Math.random() * 120)).toString(),
        processedAt: statuses[idx] !== 'pending_leader' && statuses[idx] !== 'pending_supplier'
          ? hoursFromNow(-Math.floor(Math.random() * 72)).toString()
          : undefined,
        processNote: statuses[idx] === 'approved' ? '审核通过，款项将在1-3个工作日退回原支付账户'
          : statuses[idx] === 'rejected' ? '商品已过保质期且非质量问题，拒绝退款申请'
          : undefined,
      });
    });
  }

  private seedCommissions() {
    this.orders.forEach(order => {
      if (order.status === 'picked' || order.status === 'paid') {
        const gb = this.groupBuys.find(g => g.id === order.groupBuyId);
        if (gb) {
          const amount = Number((order.totalAmount * gb.commissionRate).toFixed(2));
          this.commissions.push({
            id: 'comm' + generateId(),
            leaderId: gb.leaderId,
            groupBuyId: gb.id,
            groupBuyName: `${gb.community}-${new Date(gb.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-')}团购`,
            orderId: order.id,
            amount,
            rate: gb.commissionRate,
            settled: gb.status === 'completed' || gb.status === 'archived',
            createdAt: order.createdAt,
          });
        }
      }
    });
  }

  reset() {
    this.users = [];
    this.products = [];
    this.groupBuys = [];
    this.orders = [];
    this.refunds = [];
    this.commissions = [];
    this.seed();
  }
}

export const mockStore = new MockDataStore();
