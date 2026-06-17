import { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  QrCode,
  Wallet,
  RotateCcw,
  Menu,
  X,
  ChevronRight,
  Package,
  BarChart3,
  Truck,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

type UserRole = 'supplier' | 'leader' | 'resident';

interface AdminLayoutProps {
  children: React.ReactNode;
  role: UserRole;
  title?: string;
}

const navConfig: Record<UserRole, { path: string; label: string; icon: any }[]> = {
  supplier: [
    { path: '/supplier/dashboard', label: '数据概览', icon: BarChart3 },
    { path: '/supplier/products', label: '商品管理', icon: Package },
    { path: '/supplier/orders', label: '订单汇总', icon: ClipboardList },
    { path: '/supplier/refunds', label: '退款处理', icon: RotateCcw },
    { path: '/analytics', label: '数据统计', icon: Truck },
  ],
  leader: [
    { path: '/leader/dashboard', label: '仪表盘', icon: LayoutDashboard },
    { path: '/leader/group-buy', label: '团购管理', icon: ShoppingBag },
    { path: '/leader/sorting', label: '订单分拣', icon: ClipboardList },
    { path: '/leader/verify', label: '扫码核销', icon: QrCode },
    { path: '/leader/finance', label: '财务管理', icon: Wallet },
    { path: '/leader/refunds', label: '退款审核', icon: RotateCcw },
  ],
  resident: [
    { path: '/', label: '返回首页', icon: LayoutDashboard },
    { path: '/u/orders', label: '我的订单', icon: ShoppingBag },
    { path: '/u/cart', label: '购物车', icon: Package },
  ],
};

const roleInfo: Record<UserRole, { name: string; avatarText: string; subText: string; gradient: string }> = {
  supplier: {
    name: '鲜果源供应链',
    avatarText: '供',
    subText: '供应商后台',
    gradient: 'from-green-400 to-emerald-600',
  },
  leader: {
    name: '王团长',
    avatarText: '王',
    subText: '阳光花园小区',
    gradient: 'from-secondary-300 to-secondary-500',
  },
  resident: {
    name: '张阿姨',
    avatarText: '张',
    subText: '阳光花园小区',
    gradient: 'from-primary-300 to-primary-500',
  },
};

export default function AdminLayout({ children, role, title }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = navConfig[role] || [];
  const info = roleInfo[role];

  const handleBackHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-warm-50 flex">
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-warm-100 shadow-lg lg:shadow-none transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="px-6 py-5 border-b border-warm-100 flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={handleBackHome}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-soft">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg text-warm-900">社区团购</h1>
                <p className="text-xs text-warm-500">{info.subText}</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-warm-100 transition-colors"
            >
              <X className="w-5 h-5 text-warm-600" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto scrollbar-thin">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`nav-item group ${isActive ? 'nav-item-active' : ''}`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? '' : 'group-hover:scale-110 transition-transform'}`} />
                  <span className="flex-1 font-medium">{item.label}</span>
                  <ChevronRight
                    className={`w-4 h-4 transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                    }`}
                  />
                </NavLink>
              );
            })}
          </nav>

          <div className="p-4 border-t border-warm-100">
            <div className="card-soft p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${info.gradient} flex items-center justify-center text-white font-bold`}>
                  {info.avatarText}
                </div>
                <div>
                  <p className="font-medium text-warm-900 text-sm">{info.name}</p>
                  <p className="text-xs text-warm-500">{info.subText}</p>
                </div>
              </div>
              {role === 'leader' && (
                <div className="flex items-center justify-between text-xs">
                  <div className="text-warm-500">本月佣金</div>
                  <div className="font-bold text-primary-600">¥1,286.50</div>
                </div>
              )}
              {role === 'supplier' && (
                <div className="flex items-center justify-between text-xs">
                  <div className="text-warm-500">今日订单</div>
                  <div className="font-bold text-secondary-600">156 单</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-warm-100 px-4 py-3 flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-warm-100 transition-colors mr-3"
          >
            <Menu className="w-6 h-6 text-warm-700" />
          </button>
          <h1 className="font-display font-bold text-lg text-warm-900">
            {title || info.subText}
          </h1>
        </header>

        {title && (
          <div className="hidden lg:block px-8 pt-6 pb-2">
            <h1 className="font-display text-2xl font-bold text-warm-900">{title}</h1>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="animate-fade-in-up">{children}</div>
        </main>
      </div>
    </div>
  );
}

import { Construction, type LucideIcon } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  desc?: string;
  icon?: LucideIcon;
}

export function PlaceholderPage({ title, desc, icon: Icon }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900">{title}</h1>
        {desc && <p className="text-warm-500 mt-1">{desc}</p>}
      </div>
      <div className="card p-12 text-center">
        <div className="w-20 h-20 rounded-3xl bg-primary-50 flex items-center justify-center mx-auto mb-5">
          {Icon ? (
            <Icon className="w-10 h-10 text-primary-500" />
          ) : (
            <Construction className="w-10 h-10 text-primary-500" />
          )}
        </div>
        <h3 className="text-xl font-bold text-warm-900 mb-2">模块建设中</h3>
        <p className="text-warm-500 text-sm max-w-sm mx-auto">{desc || '该模块功能正在紧张开发中，敬请期待！'}</p>
      </div>
    </div>
  );
}
