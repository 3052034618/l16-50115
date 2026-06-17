import { useNavigate } from 'react-router-dom';
import { Package, Users, UserCircle, BarChart3, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

import type { LucideIcon } from 'lucide-react';

interface RoleCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  path: string;
  gradient: string;
  delay: number;
}

function RoleCard({ icon: Icon, title, desc, path, gradient, delay }: RoleCardProps) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(path)}
      className="group relative bg-white rounded-3xl p-6 md:p-8 text-left border border-warm-100 shadow-soft hover:shadow-card hover:-translate-y-1.5 transition-all duration-300 overflow-hidden animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn('absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-15 blur-3xl transition-opacity group-hover:opacity-25', gradient)} />
      <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110', gradient.replace('bg-', 'bg-').replace('opacity-', 'bg-opacity-').split(' ')[0] + ' ' + 'text-white shadow-soft')}>
        <Icon size={28} />
      </div>
      <h3 className="text-xl font-black text-warm-900 mb-2">{title}</h3>
      <p className="text-sm text-warm-500 leading-relaxed mb-4">{desc}</p>
      <div className="flex items-center gap-1 text-primary-500 text-sm font-semibold group-hover:gap-2 transition-all">
        进入管理后台
        <span className="transition-transform group-hover:translate-x-0.5">→</span>
      </div>
    </button>
  );
}

export default function RoleSelect() {
  const navigate = useNavigate();

  const roles: RoleCardProps[] = [
    {
      icon: Package,
      title: '供应商端',
      desc: '管理商品、订单、处理退款申请，查看销售数据',
      path: '/supplier/dashboard',
      gradient: 'bg-blue-500',
      delay: 0,
    },
    {
      icon: Users,
      title: '团长端',
      desc: '发起团购、分拣核销、财务管理、查看佣金',
      path: '/leader/dashboard',
      gradient: 'bg-secondary-500',
      delay: 80,
    },
    {
      icon: UserCircle,
      title: '用户端',
      desc: '浏览团购商品、下单、取货、申请退款',
      path: '/u/gb1',
      gradient: 'bg-primary-500',
      delay: 160,
    },
    {
      icon: BarChart3,
      title: '数据统计中心',
      desc: '全局销售趋势、复购分析、智能选品推荐',
      path: '/analytics',
      gradient: 'bg-violet-500',
      delay: 240,
    },
  ];

  return (
    <div className="min-h-screen bg-warm-50 bg-grain">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="text-center mb-12 md:mb-16 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 text-primary-600 text-xs font-semibold mb-5">
            <ShoppingCart size={14} />
            社区团购管理系统
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-warm-900 mb-4 font-display tracking-tight leading-tight">
            鲜享团购 · 三方协同平台
          </h1>
          <p className="text-base md:text-lg text-warm-500 max-w-2xl mx-auto leading-relaxed">
            连接供应商、团长与社区居民，提供高效、透明、可追溯的
            <br className="hidden md:block" />
            一站式社区团购数字化解决方案
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mb-12">
          {roles.map((r) => (
            <RoleCard key={r.title} {...r} />
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 p-6 md:p-8 bg-white rounded-3xl border border-warm-100 shadow-soft">
          {[
            { num: '3,200+', label: '累计订单' },
            { num: '18', label: '合作团长' },
            { num: '50+', label: '精选商品' },
            { num: '98.6%', label: '好评率' },
          ].map((s, i) => (
            <div
              key={i}
              className="text-center animate-fade-in-up"
              style={{ animationDelay: `${300 + i * 50}ms` }}
            >
              <p className="text-2xl md:text-3xl font-black text-primary-500 mb-1 tabular-nums">
                {s.num}
              </p>
              <p className="text-xs md:text-sm text-warm-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
