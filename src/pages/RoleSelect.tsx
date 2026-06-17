import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Users,
  BarChart3,
  Store,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';
import type { UserRole, SalesConsultant } from '../types';

interface RoleCard {
  role: UserRole;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  defaultPath: string;
}

const roleCards: RoleCard[] = [
  {
    role: 'reception',
    name: '前台接待',
    description: '访客登记、分配销售顾问',
    icon: ClipboardList,
    color: 'from-blue-500 to-cyan-500',
    defaultPath: '/',
  },
  {
    role: 'sales',
    name: '销售顾问',
    description: '跟进访客、记录沟通、设置回访',
    icon: Users,
    color: 'from-amber-500 to-orange-500',
    defaultPath: '/sales',
  },
  {
    role: 'manager',
    name: '管理层',
    description: '数据看板、销售分析、报表导出',
    icon: BarChart3,
    color: 'from-emerald-500 to-teal-500',
    defaultPath: '/dashboard',
  },
];

export default function RoleSelect() {
  const navigate = useNavigate();
  const { consultants, setCurrentUser } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const getConsultantsByRole = (role: UserRole): SalesConsultant[] => {
    return consultants.filter((c) => c.role === role);
  };

  const handleRoleSelect = (role: UserRole) => {
    if (role === 'sales') {
      setSelectedRole(role);
    } else {
      const consultant = consultants.find((c) => c.role === role);
      if (consultant) {
        handleConsultantSelect(consultant);
      }
    }
  };

  const handleConsultantSelect = (consultant: SalesConsultant) => {
    setCurrentUser(consultant);
    const roleConfig = roleCards.find((r) => r.role === consultant.role);
    navigate(roleConfig?.defaultPath || '/');
  };

  if (selectedRole === 'sales') {
    const salesConsultants = getConsultantsByRole('sales');
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
        <div className="w-full max-w-2xl">
          <button
            onClick={() => setSelectedRole(null)}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回选择角色
          </button>

          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-2xl shadow-amber-500/30 mb-5">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">选择销售顾问</h1>
            <p className="text-slate-400">请选择您的身份登录系统</p>
          </div>

          <div className="space-y-4">
            {salesConsultants.map((consultant) => {
              const stats = useAppStore
                .getState()
                .getConsultantStatsByRange({
                  start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                  end: new Date().toISOString(),
                })
                .find((s) => s.consultantId === consultant.id);

              return (
                <button
                  key={consultant.id}
                  onClick={() => handleConsultantSelect(consultant)}
                  className={cn(
                    'w-full p-5 rounded-2xl transition-all duration-300',
                    'bg-white/5 backdrop-blur-sm border border-white/10',
                    'hover:bg-white/10 hover:border-amber-500/50 hover:scale-[1.01]',
                    'hover:shadow-2xl hover:shadow-black/30',
                    'flex items-center gap-5 text-left'
                  )}
                >
                  <div
                    className={cn(
                      'w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-xl shadow-lg flex-shrink-0',
                      'from-slate-600 to-slate-800'
                    )}
                  >
                    {consultant.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white text-lg mb-1">
                      {consultant.name}
                    </div>
                    <div className="text-slate-400 text-sm">
                      {stats ? (
                        <span>
                          近30天接待 <span className="text-amber-400 font-medium">{stats.totalVisits}</span> 位 · 
                          成交 <span className="text-emerald-400 font-medium">{stats.convertedCount}</span> 位 · 
                          转化率 <span className="text-cyan-400 font-medium">{stats.conversionRate}%</span>
                        </span>
                      ) : (
                        '销售顾问'
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-6 h-6 text-slate-500 flex-shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-2xl shadow-amber-500/30 mb-6">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            访客通
          </h1>
          <p className="text-slate-400 text-lg">
            门店访客登记与销售线索追踪系统
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roleCards.map((role) => {
            const Icon = role.icon;
            const consultantsOfRole = getConsultantsByRole(role.role);

            return (
              <button
                key={role.role}
                onClick={() => handleRoleSelect(role.role)}
                className={cn(
                  'group relative overflow-hidden rounded-2xl p-8 text-left transition-all duration-300',
                  'bg-white/5 backdrop-blur-sm border border-white/10',
                  'hover:bg-white/10 hover:border-white/20 hover:scale-[1.02]',
                  'hover:shadow-2xl hover:shadow-black/30'
                )}
              >
                <div
                  className={cn(
                    'w-14 h-14 rounded-xl bg-gradient-to-br',
                    role.color,
                    'flex items-center justify-center mb-6 shadow-lg',
                    'group-hover:scale-110 transition-transform duration-300'
                  )}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {role.name}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                  {role.description}
                </p>
                {consultantsOfRole.length > 0 && (
                  <div className="flex -space-x-2">
                    {consultantsOfRole.slice(0, 3).map((c) => (
                      <div
                        key={c.id}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white text-xs font-bold border-2 border-slate-900"
                      >
                        {c.name.charAt(0)}
                      </div>
                    ))}
                    {consultantsOfRole.length > 3 && (
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold border-2 border-slate-900">
                        +{consultantsOfRole.length - 3}
                      </div>
                    )}
                  </div>
                )}
                <div
                  className={cn(
                    'absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r',
                    role.color,
                    'opacity-0 group-hover:opacity-100 transition-opacity duration-300'
                  )}
                />
              </button>
            );
          })}
        </div>

        <p className="text-center text-slate-500 text-sm mt-12">
          请选择您的角色进入系统 · Demo 演示版本
        </p>
      </div>
    </div>
  );
}
