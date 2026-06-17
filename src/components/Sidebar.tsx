import { NavLink, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  Users,
  BarChart3,
  Bell,
  LogOut,
  Store,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className }: SidebarProps) {
  const location = useLocation();
  const { currentUser, setCurrentUser } = useAppStore();

  const navItems = [
    { path: '/', label: '访客登记', icon: ClipboardList, roles: ['reception', 'sales', 'manager'] },
    { path: '/sales', label: '我的访客', icon: Users, roles: ['sales', 'manager'] },
    { path: '/reminders', label: '回访提醒', icon: Bell, roles: ['sales', 'manager'] },
    { path: '/dashboard', label: '数据看板', icon: BarChart3, roles: ['manager'] },
  ];

  const visibleNavItems = navItems.filter((item) =>
    currentUser ? item.roles.includes(currentUser.role) : true
  );

  return (
    <aside
      className={cn(
        'w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col h-screen fixed left-0 top-0 z-30',
        className
      )}
    >
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
            <Store className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide">访客通</h1>
            <p className="text-xs text-slate-400">门店访客管理系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group',
                isActive
                  ? 'bg-amber-500/20 text-amber-400 shadow-inner'
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 transition-transform duration-200',
                  isActive ? 'scale-110' : 'group-hover:scale-105'
                )}
              />
              <span className="font-medium text-sm">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {currentUser && (
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-sm font-bold shadow-lg">
              {currentUser.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400">
                {currentUser.role === 'reception' && '前台接待'}
                {currentUser.role === 'sales' && '销售顾问'}
                {currentUser.role === 'manager' && '门店经理'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setCurrentUser(null)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            切换角色
          </button>
        </div>
      )}
    </aside>
  );
}
