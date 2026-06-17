import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Clock,
  Check,
  Clock3,
  User,
  Phone,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { formatDateTime } from '../utils';
import { cn } from '../lib/utils';
import type { Reminder } from '../types';

const SNOOZE_OPTIONS = [
  { label: '5分钟', minutes: 5 },
  { label: '15分钟', minutes: 15 },
  { label: '30分钟', minutes: 30 },
  { label: '1小时', minutes: 60 },
];

export default function ReminderToast() {
  const navigate = useNavigate();
  const {
    currentUser,
    getActiveReminders,
    markReminderShown,
    completeReminder,
    snoozeReminder,
  } = useAppStore();

  const [currentReminder, setCurrentReminder] = useState<Reminder | null>(null);
  const [showSnoozeMenu, setShowSnoozeMenu] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const checkReminders = () => {
      const consultantId = currentUser.role === 'manager' ? undefined : currentUser.id;
      const active = getActiveReminders(consultantId);
      if (active.length > 0 && !currentReminder) {
        const next = active[0];
        setCurrentReminder(next);
        markReminderShown(next.id);
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 30000);

    return () => clearInterval(interval);
  }, [currentUser, currentReminder, getActiveReminders, markReminderShown]);

  const handleClose = () => {
    setCurrentReminder(null);
    setShowSnoozeMenu(false);
  };

  const handleComplete = () => {
    if (!currentReminder) return;
    completeReminder(currentReminder.id);
    handleClose();
  };

  const handleSnooze = (minutes: number) => {
    if (!currentReminder) return;
    snoozeReminder(currentReminder.id, minutes);
    handleClose();
  };

  const handleViewDetails = () => {
    if (!currentReminder) return;
    navigate('/sales');
    handleClose();
  };

  if (!currentReminder) return null;

  return (
    <div className="fixed top-6 right-6 z-[100] w-96 animate-bounce-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Bell className="w-5 h-5 animate-pulse" />
            <span className="font-semibold text-sm">回访提醒</span>
          </div>
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-md">
              {currentReminder.visitorName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-800 text-lg mb-1">
                {currentReminder.visitorName}
              </h4>
              <div className="space-y-1">
                <p className="text-sm text-slate-500 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {currentReminder.visitorPhone}
                </p>
                <p className="text-sm text-amber-600 flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDateTime(currentReminder.remindTime)}
                </p>
              </div>
            </div>
          </div>

          {currentReminder.note && (
            <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-100">
              <p className="text-sm text-amber-800">{currentReminder.note}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleComplete}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 shadow-md shadow-emerald-500/30"
            >
              <Check className="w-4 h-4" />
              已完成
            </button>
            <button
              onClick={handleViewDetails}
              className="px-4 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/30"
            >
              <ExternalLink className="w-4 h-4" />
              查看详情
            </button>
          </div>

          <div className="mt-4 relative">
            <button
              onClick={() => setShowSnoozeMenu(!showSnoozeMenu)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <Clock3 className="w-4 h-4" />
              稍后提醒
            </button>

            {showSnoozeMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                {SNOOZE_OPTIONS.map((option) => (
                  <button
                    key={option.minutes}
                    onClick={() => handleSnooze(option.minutes)}
                    className="w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {option.label}后
                    </span>
                    <ChevronRightIcon />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-slate-300"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
