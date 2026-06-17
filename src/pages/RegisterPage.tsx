import { useState, useEffect } from 'react';
import {
  User,
  Phone,
  MessageSquare,
  UserCheck,
  Clock,
  CheckCircle2,
  History,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  purposeLabels,
  formatDateTime,
  formatRelativeTime,
} from '../utils';
import { cn } from '../lib/utils';
import type { VisitPurpose, Visitor, VisitRecordWithDetails } from '../types';

const purposes: { value: VisitPurpose; label: string; icon: string; description: string }[] = [
  { value: 'consultation', label: '产品咨询', icon: '💡', description: '了解产品信息' },
  { value: 'aftersale', label: '售后服务', icon: '🔧', description: '售后问题处理' },
  { value: 'business', label: '商务洽谈', icon: '🤝', description: '合作商务沟通' },
];

export default function RegisterPage() {
  const {
    getVisitorByPhone,
    addVisitor,
    addVisitRecord,
    consultants,
    getVisitorVisits,
    getOverviewStats,
  } = useAppStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<VisitPurpose | ''>('');
  const [consultantId, setConsultantId] = useState('');
  const [existingVisitor, setExistingVisitor] = useState<Visitor | null>(null);
  const [visitorHistory, setVisitorHistory] = useState<VisitRecordWithDetails[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastRecord, setLastRecord] = useState<{ visitorName: string; consultantName: string } | null>(null);

  const salesConsultants = consultants.filter((c) => c.role === 'sales');
  const stats = getOverviewStats();

  useEffect(() => {
    if (phone.length >= 7) {
      const visitor = getVisitorByPhone(phone);
      setExistingVisitor(visitor || null);
      if (visitor) {
        setName(visitor.name);
        const visits = getVisitorVisits(visitor.id);
        setVisitorHistory(visits);
      } else {
        setVisitorHistory([]);
      }
    } else {
      setExistingVisitor(null);
      setVisitorHistory([]);
    }
  }, [phone, getVisitorByPhone, getVisitorVisits]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !purpose || !consultantId) return;

    let visitor = getVisitorByPhone(phone);
    if (!visitor) {
      visitor = addVisitor({ name, phone });
    }

    const record = addVisitRecord({
      visitorId: visitor.id,
      purpose,
      salesConsultantId: consultantId,
    });

    const consultant = consultants.find((c) => c.id === consultantId);
    setLastRecord({
      visitorName: visitor.name,
      consultantName: consultant?.name || '',
    });
    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
      setName('');
      setPhone('');
      setPurpose('');
      setConsultantId('');
      setExistingVisitor(null);
      setVisitorHistory([]);
    }, 3000);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">访客登记</h1>
        <p className="text-slate-500">快速录入访客信息，自动关联历史记录</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  来访信息登记
                </h2>
                <p className="text-sm text-slate-500">
                  请填写访客的基本信息
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-2 text-slate-400" />
                    手机号码
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="请输入手机号码"
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border-2 transition-all duration-200',
                      'focus:outline-none focus:ring-2 focus:ring-amber-500/20',
                      existingVisitor
                        ? 'border-emerald-300 bg-emerald-50/50 focus:border-emerald-500'
                        : 'border-slate-200 focus:border-amber-500 bg-white'
                    )}
                    maxLength={11}
                  />
                  {existingVisitor && (
                    <p className="mt-2 text-sm text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      已识别为历史访客
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <User className="w-4 h-4 inline mr-2 text-slate-400" />
                    访客姓名
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入访客姓名"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all duration-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  <MessageSquare className="w-4 h-4 inline mr-2 text-slate-400" />
                  来访事由
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {purposes.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPurpose(item.value)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all duration-200 text-left',
                        'hover:border-amber-300 hover:shadow-md',
                        purpose === item.value
                          ? 'border-amber-500 bg-amber-50 shadow-md'
                          : 'border-slate-200 bg-white'
                      )}
                    >
                      <div className="text-2xl mb-2">{item.icon}</div>
                      <div className="font-medium text-slate-800 text-sm">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {item.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  <UserCheck className="w-4 h-4 inline mr-2 text-slate-400" />
                  对接销售顾问
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {salesConsultants.map((consultant) => (
                    <button
                      key={consultant.id}
                      type="button"
                      onClick={() => setConsultantId(consultant.id)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all duration-200',
                        'hover:border-amber-300 hover:shadow-md',
                        'flex flex-col items-center gap-2',
                        consultantId === consultant.id
                          ? 'border-amber-500 bg-amber-50 shadow-md'
                          : 'border-slate-200 bg-white'
                      )}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold text-lg">
                        {consultant.name.charAt(0)}
                      </div>
                      <div className="font-medium text-slate-800 text-sm">
                        {consultant.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        销售顾问
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!name || !phone || !purpose || !consultantId}
                className={cn(
                  'w-full py-4 rounded-xl font-semibold text-white transition-all duration-300',
                  'flex items-center justify-center gap-2',
                  name && phone && purpose && consultantId
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:-translate-y-0.5'
                    : 'bg-slate-300 cursor-not-allowed'
                )}
              >
                确认登记
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          {visitorHistory.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-amber-500" />
                <h3 className="font-semibold text-slate-800">历史来访记录</h3>
                <span className="ml-auto text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                  共 {visitorHistory.length} 次
                </span>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {visitorHistory.map((visit, index) => (
                  <div
                    key={visit.id}
                    className={cn(
                      'p-4 rounded-xl border border-slate-100 bg-slate-50/50',
                      index === 0 && 'border-amber-200 bg-amber-50/50'
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={cn(
                          'text-xs px-2 py-1 rounded-full font-medium',
                          visit.status === 'converted'
                            ? 'bg-emerald-100 text-emerald-700'
                            : visit.status === 'following'
                            ? 'bg-blue-100 text-blue-700'
                            : visit.status === 'lost'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-600'
                        )}
                      >
                        {visit.status === 'pending' && '待跟进'}
                        {visit.status === 'following' && '跟进中'}
                        {visit.status === 'converted' && '已成交'}
                        {visit.status === 'lost' && '已流失'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatRelativeTime(visit.visitTime)}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600 mb-1">
                      事由：{purposeLabels[visit.purpose]}
                    </div>
                    <div className="text-xs text-slate-500">
                      顾问：{visit.consultantName}
                    </div>
                    {visit.intentionLevel && (
                      <div className="text-xs text-slate-500 mt-1">
                        意向等级：
                        <span
                          className={cn(
                            'font-medium ml-1',
                            visit.intentionLevel === 'A' && 'text-red-600',
                            visit.intentionLevel === 'B' && 'text-orange-600',
                            visit.intentionLevel === 'C' && 'text-yellow-600',
                            visit.intentionLevel === 'D' && 'text-slate-500'
                          )}
                        >
                          {visit.intentionLevel}级
                        </span>
                      </div>
                    )}
                    <div className="text-xs text-slate-400 mt-2">
                      {formatDateTime(visit.visitTime)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              今日数据
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">今日访客</span>
                <span className="text-2xl font-bold text-amber-400">
                  {stats.todayVisits}
                </span>
              </div>
              <div className="h-px bg-slate-700" />
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">本周访客</span>
                <span className="text-xl font-semibold">
                  {stats.weekVisits}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">总转化率</span>
                <span className="text-xl font-semibold text-emerald-400">
                  {stats.conversionRate}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-10 max-w-md w-full mx-4 text-center transform animate-bounce-in shadow-2xl">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              登记成功
            </h3>
            <p className="text-slate-500 mb-6">
              访客 <span className="font-semibold text-slate-700">{lastRecord?.visitorName}</span>{' '}
              已登记，将由{' '}
              <span className="font-semibold text-amber-600">
                {lastRecord?.consultantName}
              </span>{' '}
              顾问接待
            </p>
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 animate-progress" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
