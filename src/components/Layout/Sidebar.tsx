import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  RotateCcw,
  BarChart3,
  Users,
  QrCode,
  Wallet,
  ShoppingCart,
  ShoppingBag,
  Home,
} from 'lucide-react';
import type { UserRole } from '@shared/types';
import { useAppStore } from '@/store/useAppStore';

interface MenuItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const supplierMenus: MenuItem[] = [
  { to: '/supplier/dashboard', label: '仪表盘', icon: <LayoutDashboard size={20} /> },
  { to: '/supplier/products', label: '商品管理', icon: <Package size={20} /> },
  { to: '/supplier/orders', label: '订单汇总', icon: <ClipboardList size={20} /> },
  { to: '/supplier/refunds', label: '退款处理', icon: <RotateCcw size={20} /> },
  { to: '/supplier/analytics', label: '数据统计', icon: <BarChart3 size={20} /> },
];

const leaderMenus: MenuItem[] = [
  { to: '/leader/dashboard', label: '仪表盘', icon: <LayoutDashboard size={20} /> },
  { to: '/leader/group-buys', label: '团购管理', icon: <Users size={20} /> },
  { to: '/leader/verify', label: '扫码核销', icon: <QrCode size={20} /> },
  { to: '/leader/finance', label: '财务管理', icon: <Wallet size={20} /> },
  { to: '/leader/refunds', label: '退款确认', icon: <RotateCcw size={20} /> },
  { to: '/leader/analytics', label: '数据统计', icon: <BarChart3 size={20} /> },
];

const residentMenus: MenuItem[] = [
  { to: '/', label: '返回首页', icon: <Home size={20} /> },
  { to: '/resident/cart', label: '购物车', icon: <ShoppingCart size={20} /> },
  { to: '/resident/orders', label: '我的订单', icon: <ShoppingBag size={20} /> },
  { to: '/resident/analytics', label: '数据统计', icon: <BarChart3 size={20} /> },
];

const menusByRole: Record<UserRole, MenuItem[]> = {
  supplier: supplierMenus,
  leader: leaderMenus,
  resident: residentMenus,
};

const roleNames: Record<UserRole, string> = {
  supplier: '供应商后台',
  leader: '团长后台',
  resident: '居民中心',
};

interface SidebarProps {
  collapsed?: boolean;
  onClose?: () => void;
}

export function Sidebar({ collapsed, onClose }: SidebarProps) {
  const currentRole = useAppStore((s) => s.currentRole);
  const location = useLocation();

  const menus = currentRole ? menusByRole[currentRole] : [];

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <aside
      className={`flex flex-col h-full bg-white border-r border-warm-100 transition-all duration-300 ${
        collapsed ? 'w-0 lg:w-20' : 'w-64'
      } ${collapsed ? 'overflow-hidden' : ''}`}
    >
      <div className={`flex items-center h-16 px-5 border-b border-warm-100 flex-shrink-0 ${collapsed ? 'lg:px-3 lg:justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-soft flex-shrink-0">
          团
        </div>
        <div className={`ml-3 transition-opacity duration-200 ${collapsed ? 'lg:opacity-0 lg:w-0 lg:overflow-hidden' : ''}`}>
          <div className="font-bold text-warm-900 text-base">邻里团</div>
          <div className="text-xs text-warm-500">{currentRole ? roleNames[currentRole] : ''}</div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {menus.map((menu) => {
          const active = isActive(menu.to);
          return (
            <NavLink
              key={menu.to}
              to={menu.to}
              onClick={onClose}
              className={`nav-item ${active ? 'nav-item-active' : ''} ${
                collapsed ? 'lg:justify-center lg:px-2' : ''
              }`}
            >
              <span className="flex-shrink-0">{menu.icon}</span>
              <span
                className={`transition-opacity duration-200 ${
                  collapsed ? 'lg:opacity-0 lg:w-0 lg:overflow-hidden lg:hidden' : ''
                }`}
              >
                {menu.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className={`p-4 border-t border-warm-100 ${collapsed ? 'lg:hidden' : ''}`}>
        <div className="text-xs text-warm-400 text-center">邻里团 · v1.0.0</div>
      </div>
    </aside>
  );
}
