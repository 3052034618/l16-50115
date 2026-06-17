import { useEffect, useState } from 'react';
import {
  Plus,
  MapPin,
  Calendar,
  Clock,
  Users,
  DollarSign,
  Wallet,
  Share2,
  QrCode,
  ClipboardList,
  Search,
  X,
  Check,
  ChevronRight,
  Copy,
  Package,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { apiClient } from '@/lib/apiClient';
import type { GroupBuy, GroupBuyStatus, Product, Order } from '@shared/types';
import { useNavigate } from 'react-router-dom';

type TabKey = 'recruiting' | 'closed' | 'ongoing' | 'completed';

const tabs: { key: TabKey; label: string; statuses: GroupBuyStatus[] }[] = [
  { key: 'recruiting', label: '招募中', statuses: ['recruiting'] },
  { key: 'closed', label: '已截单', statuses: ['closed'] },
  { key: 'ongoing', label: '进行中', statuses: ['supplier_shipped', 'delivered'] },
  { key: 'completed', label: '已完成', statuses: ['completed', 'archived'] },
];

const statusConfig: Record<GroupBuyStatus, { label: string; className: string }> = {
  recruiting: { label: '招募中', className: 'bg-primary-100 text-primary-700' },
  closed: { label: '已截单', className: 'bg-amber-100 text-amber-700' },
  supplier_shipped: { label: '供应商发货中', className: 'bg-blue-100 text-blue-700' },
  delivered: { label: '已送达自提点', className: 'bg-secondary-100 text-secondary-700' },
  completed: { label: '已完成', className: 'bg-warm-100 text-warm-600' },
  archived: { label: '已归档', className: 'bg-warm-100 text-warm-500' },
};

interface CreateForm {
  productIds: string[];
  community: string;
  pickupAddress: string;
  pickupTime: string;
  deadline: string;
  commissionRate: number;
}

export default function GroupBuyList() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('recruiting');
  const [groupBuys, setGroupBuys] = useState<GroupBuy[]>([]);
  const [allGroupBuys, setAllGroupBuys] = useState<GroupBuy[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState<GroupBuy | null>(null);
  const [form, setForm] = useState<CreateForm>({
    productIds: [],
    community: '阳光花园小区',
    pickupAddress: '阳光花园3号楼1单元101室',
    pickupTime: '',
    deadline: '',
    commissionRate: 8,
  });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gbData, prodData, orderData] = await Promise.all([
          apiClient.get<GroupBuy[]>('/group-buys?leaderId=ld1'),
          apiClient.get<Product[]>('/products'),
          apiClient.get<Order[]>('/orders'),
        ]);
        setAllGroupBuys(gbData);
        setProducts(prodData);
        setOrders(orderData);
      } catch (e) {
        console.error('Failed to fetch data', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const currentTab = tabs.find((t) => t.key === activeTab)!;
    let filtered = allGroupBuys.filter((gb) => currentTab.statuses.includes(gb.status));
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (gb) => gb.community.toLowerCase().includes(q) || gb.pickupAddress.toLowerCase().includes(q),
      );
    }
    setGroupBuys(filtered);
  }, [activeTab, allGroupBuys, search]);

  const getGBStats = (gb: GroupBuy) => {
    const gbOrders = orders.filter(
      (o) => o.groupBuyId === gb.id && o.status !== 'cancelled' && o.status !== 'pending_payment',
    );
    const orderCount = gbOrders.length;
    const totalAmount = gbOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const commission = totalAmount * gb.commissionRate;
    return { orderCount, totalAmount, commission };
  };

  const handleCreate = async () => {
    if (form.productIds.length === 0) {
      alert('请至少选择一个商品');
      return;
    }
    if (!form.pickupTime || !form.deadline) {
      alert('请填写取货时间和截单时间');
      return;
    }
    setSubmitting(true);
    try {
      const newGB = await apiClient.post<GroupBuy>('/group-buys', {
        leaderId: 'ld1',
        community: form.community,
        pickupAddress: form.pickupAddress,
        pickupTime: form.pickupTime,
        deadline: form.deadline,
        productIds: form.productIds,
        commissionRate: form.commissionRate / 100,
        status: 'recruiting',
      });
      setAllGroupBuys([newGB, ...allGroupBuys]);
      setShowCreateModal(false);
      setForm({
        productIds: [],
        community: '阳光花园小区',
        pickupAddress: '阳光花园3号楼1单元101室',
        pickupTime: '',
        deadline: '',
        commissionRate: 8,
      });
    } catch (e) {
      alert('创建失败：' + (e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleProduct = (id: string) => {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(id)
        ? prev.productIds.filter((p) => p !== id)
        : [...prev.productIds, id],
    }));
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

  const shareUrl = (gb: GroupBuy) =>
    `${window.location.origin}/group-buy/${gb.shareCode}`;

  return (
    <AdminLayout role="leader" title="团购管理">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">团购管理</h1>
            <p className="text-warm-500 mt-1">管理您的所有团购活动</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            创建团购
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-warm-100">
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
              <input
                type="text"
                placeholder="搜索小区名称或自提地址..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-base pl-11"
              />
            </div>
          </div>

          <div className="flex border-b border-warm-100 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const count = allGroupBuys.filter((gb) => tab.statuses.includes(gb.status)).length;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-5 sm:px-6 py-4 font-medium text-sm whitespace-nowrap transition-colors ${
                    isActive ? 'text-primary-600' : 'text-warm-500 hover:text-warm-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-2 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-medium ${
                      isActive ? 'bg-primary-100 text-primary-700' : 'bg-warm-100 text-warm-500'
                    }`}
                  >
                    {count}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-36 bg-warm-100 rounded-2xl" />
                ))}
              </div>
            ) : groupBuys.length === 0 ? (
              <div className="text-center py-16">
                <Package className="w-16 h-16 mx-auto mb-4 text-warm-300" />
                <p className="text-warm-500 mb-2">暂无{activeTab === 'recruiting' ? '招募中' : activeTab === 'closed' ? '已截单' : activeTab === 'ongoing' ? '进行中' : '已完成'}的团购</p>
                {activeTab === 'recruiting' && (
                  <button onClick={() => setShowCreateModal(true)} className="btn-secondary mt-2">
                    创建第一个团购
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {groupBuys.map((gb) => {
                  const cfg = statusConfig[gb.status];
                  const { orderCount, totalAmount, commission } = getGBStats(gb);
                  return (
                    <div
                      key={gb.id}
                      className="group border border-warm-100 rounded-2xl p-5 hover:border-primary-200 hover:shadow-hover transition-all duration-300"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <h3 className="font-bold text-warm-900 text-lg">{gb.community}</h3>
                            <span className={`badge ${cfg.className}`}>{cfg.label}</span>
                          </div>
                          <div className="space-y-1.5 text-sm text-warm-500">
                            <p className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">{gb.pickupAddress}</span>
                            </p>
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                取货：{formatDate(gb.pickupTime)}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                截单：{formatDate(gb.deadline)}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-3 mt-4">
                            <div className="p-3 rounded-xl bg-warm-50 text-center">
                              <div className="text-xs text-warm-500 mb-0.5 flex items-center justify-center gap-1">
                                <Users className="w-3 h-3" />订单数
                              </div>
                              <p className="font-bold text-warm-900">{orderCount}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-warm-50 text-center">
                              <div className="text-xs text-warm-500 mb-0.5 flex items-center justify-center gap-1">
                                <DollarSign className="w-3 h-3" />总金额
                              </div>
                              <p className="font-bold text-primary-600">¥{totalAmount.toFixed(2)}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-secondary-50 text-center">
                              <div className="text-xs text-secondary-600 mb-0.5 flex items-center justify-center gap-1">
                                <Wallet className="w-3 h-3" />佣金
                              </div>
                              <p className="font-bold text-secondary-700">¥{commission.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex lg:flex-col gap-2 lg:gap-2 lg:min-w-[140px]">
                          <button
                            onClick={() => setShowShareModal(gb)}
                            className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl2 border border-warm-200 text-warm-700 hover:bg-warm-50 hover:border-warm-300 transition-all text-sm font-medium"
                          >
                            <Share2 className="w-4 h-4" />
                            分享
                          </button>
                          {(gb.status === 'closed' || gb.status === 'supplier_shipped' || gb.status === 'delivered') && (
                            <button
                              onClick={() => navigate('/leader/sorting')}
                              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl2 bg-primary-500 text-white hover:bg-primary-600 transition-all text-sm font-medium shadow-soft"
                            >
                              <ClipboardList className="w-4 h-4" />
                              分拣
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl animate-fade-in-up">
            <div className="p-5 border-b border-warm-100 flex items-center justify-between sticky top-0 bg-white sm:rounded-t-3xl z-10">
              <div>
                <h2 className="font-display font-bold text-xl text-warm-900">创建团购活动</h2>
                <p className="text-sm text-warm-500 mt-0.5">选择商品并设置团购信息</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin">
              <div>
                <label className="label-base flex items-center justify-between">
                  <span>选择商品 <span className="text-warm-400 font-normal">({form.productIds.length}个已选)</span></span>
                  <button
                    onClick={() => setForm({ ...form, productIds: products.map((p) => p.id) })}
                    className="text-xs text-primary-600 hover:text-primary-700"
                  >
                    全选
                  </button>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto scrollbar-thin pr-1">
                  {products.map((p) => {
                    const checked = form.productIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() => toggleProduct(p.id)}
                        className={`relative flex items-center gap-3 p-3 rounded-xl2 border text-left transition-all ${
                          checked
                            ? 'border-primary-400 bg-primary-50/60'
                            : 'border-warm-200 hover:border-warm-300 hover:bg-warm-50'
                        }`}
                      >
                        <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-warm-900 line-clamp-1">{p.name}</p>
                          <p className="text-xs text-warm-500 mt-0.5">{p.category} · {p.unit}</p>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-bold text-primary-600 text-sm">¥{p.groupPrice}</span>
                            <span className="text-xs text-warm-400 line-through">¥{p.originalPrice}</span>
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                            checked
                              ? 'bg-primary-500 border-primary-500'
                              : 'border-warm-300'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-base">小区名称</label>
                  <input
                    type="text"
                    value={form.community}
                    onChange={(e) => setForm({ ...form, community: e.target.value })}
                    className="input-base"
                    placeholder="如：阳光花园小区"
                  />
                </div>
                <div>
                  <label className="label-base">佣金比例 (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={form.commissionRate}
                    onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })}
                    className="input-base"
                  />
                </div>
              </div>

              <div>
                <label className="label-base">自提地址</label>
                <input
                  type="text"
                  value={form.pickupAddress}
                  onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
                  className="input-base"
                  placeholder="详细自提地址"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-base">取货时间</label>
                  <input
                    type="datetime-local"
                    value={form.pickupTime}
                    onChange={(e) => setForm({ ...form, pickupTime: e.target.value })}
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="label-base">截单时间</label>
                  <input
                    type="datetime-local"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="input-base"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-warm-100 flex gap-3 sticky bottom-0 bg-white sm:rounded-b-3xl">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                disabled={submitting}
                className="flex-1 btn-primary disabled:opacity-60"
              >
                {submitting ? '创建中...' : '确认创建'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setShowShareModal(null)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-xl text-warm-900">分享团购</h2>
              <button
                onClick={() => setShowShareModal(null)}
                className="p-2 rounded-lg hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-500" />
              </button>
            </div>

            <div className="flex flex-col items-center space-y-4">
              <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center border-2 border-dashed border-primary-200">
                <div className="text-center">
                  <QrCode className="w-20 h-20 mx-auto text-primary-400" />
                  <p className="text-xs text-warm-500 mt-2">二维码占位</p>
                </div>
              </div>

              <div className="text-center">
                <p className="font-bold text-warm-900">{showShareModal.community}</p>
                <p className="text-sm text-warm-500 mt-1">分享码：{showShareModal.shareCode}</p>
              </div>

              <div className="w-full">
                <label className="label-base text-xs">分享链接</label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={shareUrl(showShareModal)}
                    className="input-base text-sm flex-1 pr-2 py-2"
                  />
                  <button
                    onClick={() => handleCopy(shareUrl(showShareModal))}
                    className={`px-4 rounded-xl2 font-medium text-sm flex items-center gap-1.5 transition-all ${
                      copied
                        ? 'bg-secondary-500 text-white'
                        : 'bg-warm-100 text-warm-700 hover:bg-warm-200'
                    }`}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? '已复制' : '复制'}
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowShareModal(null)}
                className="w-full btn-primary"
              >
                <ChevronRight className="w-4 h-4 inline-block" />
                查看团购详情
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
