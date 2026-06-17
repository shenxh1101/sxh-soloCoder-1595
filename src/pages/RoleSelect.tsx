import { useNavigate } from 'react-router-dom';
import { ClipboardList, Users, BarChart3, Store } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

const roles = [
  {
    role: 'reception' as const,
    name: '前台接待',
    description: '访客登记、分配销售顾问',
    icon: ClipboardList,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-600',
    defaultPath: '/',
  },
  {
    role: 'sales' as const,
    name: '销售顾问',
    description: '跟进访客、记录沟通、设置回访',
    icon: Users,
    color: 'from-amber-500 to-orange-500',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-600',
    defaultPath: '/sales',
  },
  {
    role: 'manager' as const,
    name: '管理层',
    description: '数据看板、销售分析、报表导出',
    icon: BarChart3,
    color: 'from-emerald-500 to-teal-500',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
    defaultPath: '/dashboard',
  },
];

export default function RoleSelect() {
  const navigate = useNavigate();
  const { consultants, setCurrentUser } = useAppStore();

  const handleRoleSelect = (role: typeof roles[number]) => {
    const consultant = consultants.find((c) => c.role === role.role);
    if (consultant) {
      setCurrentUser(consultant);
      navigate(role.defaultPath);
    }
  };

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
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.role}
                onClick={() => handleRoleSelect(role)}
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
                <p className="text-slate-400 text-sm leading-relaxed">
                  {role.description}
                </p>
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
