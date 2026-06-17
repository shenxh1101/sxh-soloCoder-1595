import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Phone,
  Calendar,
  AlertCircle,
  Check,
  User,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  formatDateTime,
  formatRelativeTime,
  isOverdue,
} from '../utils';
import { cn } from '../lib/utils';
import type { Reminder } from '../types';

type FilterType = 'all' | 'pending' | 'completed' | 'overdue';

export default function RemindersPage() {
  const { currentUser, getReminders, completeReminder } = useAppStore();
  const [filter, setFilter] = useState<FilterType>('all');

  const consultantId = currentUser?.role === 'manager' ? undefined : currentUser?.id || 'consultant-1';
  const allReminders = getReminders(consultantId);

  const filteredReminders = allReminders.filter((reminder) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !reminder.isCompleted;
    if (filter === 'completed') return reminder.isCompleted;
    if (filter === 'overdue') return !reminder.isCompleted && isOverdue(reminder.remindTime);
    return true;
  });

  const pendingCount = allReminders.filter((r) => !r.isCompleted).length;
  const overdueCount = allReminders.filter((r) => !r.isCompleted && isOverdue(r.remindTime)).length;
  const completedCount = allReminders.filter((r) => r.isCompleted).length;

  const handleComplete = (id: string) => {
    completeReminder(id);
  };

  const filters = [
    { key: 'all' as const, label: '全部', count: allReminders.length },
    { key: 'pending' as const, label: '待处理', count: pendingCount },
    { key: 'overdue' as const, label: '已逾期', count: overdueCount },
    { key: 'completed' as const, label: '已完成', count: completedCount },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">回访提醒</h1>
        <p className="text-slate-500">管理您的回访待办事项，不错过每一次跟进机会</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {allReminders.length}
              </div>
              <div className="text-sm text-slate-500">总提醒数</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {pendingCount}
              </div>
              <div className="text-sm text-slate-500">待处理</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {overdueCount}
              </div>
              <div className="text-sm text-slate-500">已逾期</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {completedCount}
              </div>
              <div className="text-sm text-slate-500">已完成</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  filter === f.key
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'ml-2 px-1.5 py-0.5 rounded-full text-xs',
                    filter === f.key
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-500'
                  )}
                >
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredReminders.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Bell className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-slate-400 text-lg">暂无提醒</p>
              <p className="text-slate-300 text-sm mt-1">
                设置回访提醒后会在这里显示
              </p>
            </div>
          ) : (
            filteredReminders.map((reminder) => (
              <ReminderItem
                key={reminder.id}
                reminder={reminder}
                onComplete={handleComplete}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface ReminderItemProps {
  reminder: Reminder;
  onComplete: (id: string) => void;
}

function ReminderItem({ reminder, onComplete }: ReminderItemProps) {
  const overdue = !reminder.isCompleted && isOverdue(reminder.remindTime);

  return (
    <div
      className={cn(
        'p-5 transition-all hover:bg-slate-50',
        reminder.isCompleted && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
            reminder.isCompleted
              ? 'bg-emerald-100'
              : overdue
              ? 'bg-red-100'
              : 'bg-amber-100'
          )}
        >
          {reminder.isCompleted ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          ) : overdue ? (
            <AlertCircle className="w-6 h-6 text-red-600" />
          ) : (
            <Bell className="w-6 h-6 text-amber-600" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3
              className={cn(
                'font-semibold text-slate-800',
                reminder.isCompleted && 'line-through text-slate-400'
              )}
            >
              {reminder.visitorName}
            </h3>
            {overdue && !reminder.isCompleted && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600 font-medium">
                已逾期
              </span>
            )}
            {reminder.isCompleted && (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-600 font-medium">
                已完成
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-500 mb-2">
            <span className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              {reminder.visitorPhone}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDateTime(reminder.remindTime)}
            </span>
          </div>

          {reminder.note && (
            <p className="text-sm text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
              {reminder.note}
            </p>
          )}

          <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatRelativeTime(reminder.remindTime)}
          </div>
        </div>

        {!reminder.isCompleted && (
          <button
            onClick={() => onComplete(reminder.id)}
            className="flex-shrink-0 px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors flex items-center gap-2 shadow-md shadow-emerald-500/30"
          >
            <Check className="w-4 h-4" />
            标记完成
          </button>
        )}
      </div>
    </div>
  );
}
