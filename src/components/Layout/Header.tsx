import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  Store,
  Users,
  Home,
  ChevronRight,
} from 'lucide-react';
import type { UserRole } from '@shared/types';
import { useAppStore } from '@/store/useAppStore';
import { toast } from '@/store/useToastStore';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
}

const roleOptions: { value: UserRole; label: string; icon: React.ReactNode }[] = [
  { value: 'supplier', label: '供应商', icon: <Store size={16} /> },
  { value: 'leader', label: '团长', icon: <Users size={16} /> },
  { value: 'resident', label: '居民', icon: <Home size={16} /> },
];

const roleDashboards: Record<UserRole, string> = {
  supplier: '/supplier/dashboard',
  leader: '/leader/dashboard',
  resident: '/',
};

const breadcrumbMap: Record<string, string> = {
  dashboard: '仪表盘',
  products: '商品管理',
  orders: '订单汇总',
  refunds: '退款处理',
  analytics: '数据统计',
  'group-buys': '团购管理',
  verify: '扫码核销',
  finance: '财务管理',
  cart: '购物车',
};

export function Header({
  onToggleSidebar,
  sidebarCollapsed,
  mobileMenuOpen,
  onCloseMobileMenu,
}: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useAppStore((s) => s.currentUser);
  const currentRole = useAppStore((s) => s.currentRole);
  const setCurrentRole = useAppStore((s) => s.setCurrentRole);
  const logout = useAppStore((s) => s.logout);

  const [roleOpen, setRoleOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const roleRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSwitchRole = (role: UserRole) => {
    setCurrentRole(role);
    setRoleOpen(false);
    navigate(roleDashboards[role]);
    toast.info(`已切换为${roleOptions.find((r) => r.value === role)?.label}身份`);
  };

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    navigate('/');
    toast.info('已退出登录');
  };

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments
    .map((seg) => ({ key: seg, label: breadcrumbMap[seg] || seg }))
    .filter((b) => b.label !== b.key);

  const currentRoleOption = roleOptions.find((r) => r.value === currentRole);

  return (
    <header className="h-16 bg-white border-b border-warm-100 flex items-center px-4 lg:px-6 flex-shrink-0">
      <button
        onClick={mobileMenuOpen ? onCloseMobileMenu : onToggleSidebar}
        className="p-2 rounded-xl hover:bg-warm-100 transition-colors text-warm-600 lg:hidden"
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <button
        onClick={onToggleSidebar}
        className={`p-2 rounded-xl hover:bg-warm-100 transition-colors text-warm-600 hidden lg:block ${
          sidebarCollapsed ? 'lg:inline-flex' : ''
        }`}
      >
        <Menu size={20} />
      </button>

      <nav className="hidden md:flex items-center ml-4 text-sm text-warm-500">
        <span className="hover:text-primary-600 cursor-pointer" onClick={() => navigate('/')}>
          首页
        </span>
        {breadcrumbs.map((bc, idx) => (
          <span key={bc.key} className="flex items-center">
            <ChevronRight size={14} className="mx-2 text-warm-300" />
            <span className={idx === breadcrumbs.length - 1 ? 'text-warm-800 font-medium' : ''}>
              {bc.label}
            </span>
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2 lg:gap-3">
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => {
              setRoleOpen(!roleOpen);
              setUserOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-warm-50 hover:bg-warm-100 transition-colors text-sm"
          >
            <span className="text-primary-600">{currentRoleOption?.icon}</span>
            <span className="text-warm-700 font-medium hidden sm:inline">
              {currentRoleOption?.label}
            </span>
            <ChevronDown size={14} className={`text-warm-400 transition-transform ${roleOpen ? 'rotate-180' : ''}`} />
          </button>

          {roleOpen && (
            <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-2xl shadow-card border border-warm-100 py-2 z-50">
              {roleOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleSwitchRole(opt.value)}
                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                    opt.value === currentRole
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-warm-700 hover:bg-warm-50'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative" ref={userRef}>
          <button
            onClick={() => {
              setUserOpen(!userOpen);
              setRoleOpen(false);
            }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-warm-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-medium shadow-soft">
              {currentUser?.name?.charAt(0) || <User size={16} />}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-sm text-warm-800 font-medium leading-tight">
                {currentUser?.name || '未登录'}
              </div>
              <div className="text-xs text-warm-400 leading-tight">{currentUser?.phone}</div>
            </div>
            <ChevronDown size={14} className={`text-warm-400 transition-transform hidden sm:block ${userOpen ? 'rotate-180' : ''}`} />
          </button>

          {userOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-card border border-warm-100 py-2 z-50">
              <div className="px-4 py-3 border-b border-warm-100 sm:hidden">
                <div className="text-warm-800 font-medium">{currentUser?.name}</div>
                <div className="text-xs text-warm-400">{currentUser?.phone}</div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
                <span>退出登录</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
