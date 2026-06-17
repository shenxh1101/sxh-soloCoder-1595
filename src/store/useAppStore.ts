import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Visitor,
  VisitRecord,
  FollowUpRecord,
  Reminder,
  SalesConsultant,
  VisitRecordWithDetails,
  OverviewStats,
  ConsultantStats,
  PurposeDistribution,
  DailyVisitData,
  VisitPurpose,
  IntentionLevel,
  VisitStatus,
  DateRange,
} from '../types';
import {
  consultants as mockConsultants,
  visitors as mockVisitors,
  visitRecords as mockVisitRecords,
  followUpRecords as mockFollowUpRecords,
  reminders as mockReminders,
} from '../data/mockData';

interface AppState {
  currentUser: SalesConsultant | null;
  visitors: Visitor[];
  visitRecords: VisitRecord[];
  followUpRecords: FollowUpRecord[];
  reminders: Reminder[];
  consultants: SalesConsultant[];
  shownReminderIds: string[];

  setCurrentUser: (user: SalesConsultant | null) => void;

  addVisitor: (visitor: Omit<Visitor, 'id' | 'createdAt'>) => Visitor;
  getVisitorByPhone: (phone: string) => Visitor | undefined;
  getVisitorById: (id: string) => Visitor | undefined;

  addVisitRecord: (record: Omit<VisitRecord, 'id' | 'status' | 'visitTime'> & { status?: VisitStatus; visitTime?: string }) => VisitRecord;
  getVisitRecordsByConsultant: (consultantId: string) => VisitRecordWithDetails[];
  getVisitRecordById: (id: string) => VisitRecordWithDetails | undefined;
  getVisitorVisits: (visitorId: string) => VisitRecordWithDetails[];
  updateVisitStatus: (id: string, status: VisitStatus, intentionLevel?: IntentionLevel) => void;

  markVisitConverted: (id: string, data: { dealAmount: number; dealTime?: string; dealNotes?: string }) => void;
  markVisitLost: (id: string, data: { lostReason: string }) => void;

  addFollowUp: (record: Omit<FollowUpRecord, 'id' | 'followTime'> & { followTime?: string }) => FollowUpRecord;
  getFollowUpsByVisit: (visitRecordId: string) => FollowUpRecord[];

  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'isCompleted'>) => Reminder;
  getReminders: (consultantId?: string) => Reminder[];
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  getActiveReminders: (consultantId?: string) => Reminder[];
  markReminderShown: (id: string) => void;

  getOverviewStats: () => OverviewStats;
  getConsultantStats: () => ConsultantStats[];
  getPurposeDistribution: () => PurposeDistribution[];
  getDailyVisits: (days: number) => DailyVisitData[];

  getOverviewStatsByRange: (range: DateRange) => OverviewStats;
  getConsultantStatsByRange: (range: DateRange) => ConsultantStats[];
  getPurposeDistributionByRange: (range: DateRange) => PurposeDistribution[];
  getDailyVisitsByRange: (range: DateRange) => DailyVisitData[];
  getExportDataByRange: (range: DateRange) => any[];

  resetData: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

const purposeLabels: Record<VisitPurpose, string> = {
  consultation: '咨询',
  aftersale: '售后',
  business: '商务洽谈',
};

function isToday(dateStr: string): boolean {
  const date = new Date(dateStr);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function isThisWeek(dateStr: string): boolean {
  const date = new Date(dateStr);
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  weekStart.setHours(0, 0, 0, 0);
  return date >= weekStart;
}

function isInRange(dateStr: string, range: DateRange): boolean {
  const date = new Date(dateStr);
  const start = new Date(range.start);
  const end = new Date(range.end);
  end.setHours(23, 59, 59, 999);
  return date >= start && date <= end;
}

function getDefaultDateRange(days: number): DateRange {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function buildVisitWithDetails(
  record: VisitRecord,
  state: Pick<AppState, 'visitors' | 'consultants' | 'followUpRecords'>
): VisitRecordWithDetails {
  const visitor = state.visitors.find((v) => v.id === record.visitorId);
  const consultant = state.consultants.find((c) => c.id === record.salesConsultantId);
  const followUps = state.followUpRecords.filter(
    (f) => f.visitRecordId === record.id
  );
  return {
    ...record,
    visitorName: visitor?.name || '未知',
    visitorPhone: visitor?.phone || '',
    consultantName: consultant?.name || '未知',
    followUps,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      visitors: mockVisitors,
      visitRecords: mockVisitRecords,
      followUpRecords: mockFollowUpRecords,
      reminders: mockReminders,
      consultants: mockConsultants,
      shownReminderIds: [],

      setCurrentUser: (user) => set({ currentUser: user, shownReminderIds: [] }),

      addVisitor: (visitorData) => {
        const newVisitor: Visitor = {
          ...visitorData,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          visitors: [...state.visitors, newVisitor],
        }));
        return newVisitor;
      },

      getVisitorByPhone: (phone) => {
        return get().visitors.find((v) => v.phone === phone);
      },

      getVisitorById: (id) => {
        return get().visitors.find((v) => v.id === id);
      },

      addVisitRecord: (recordData) => {
        const newRecord: VisitRecord = {
          ...recordData,
          id: generateId(),
          visitTime: new Date().toISOString(),
          status: recordData.status || 'pending',
        };
        set((state) => ({
          visitRecords: [...state.visitRecords, newRecord],
        }));
        return newRecord;
      },

      getVisitRecordsByConsultant: (consultantId) => {
        const state = get();
        const records = state.visitRecords.filter(
          (r) => r.salesConsultantId === consultantId
        );

        return records
          .map((r) => buildVisitWithDetails(r, state))
          .sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
      },

      getVisitRecordById: (id) => {
        const state = get();
        const record = state.visitRecords.find((r) => r.id === id);
        if (!record) return undefined;
        return buildVisitWithDetails(record, state);
      },

      getVisitorVisits: (visitorId) => {
        const state = get();
        const records = state.visitRecords.filter((r) => r.visitorId === visitorId);
        return records
          .map((r) => buildVisitWithDetails(r, state))
          .sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
      },

      updateVisitStatus: (id, status, intentionLevel) => {
        set((state) => ({
          visitRecords: state.visitRecords.map((r) =>
            r.id === id
              ? { ...r, status, intentionLevel: intentionLevel ?? r.intentionLevel }
              : r
          ),
        }));
      },

      markVisitConverted: (id, { dealAmount, dealTime, dealNotes }) => {
        set((state) => ({
          visitRecords: state.visitRecords.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'converted' as VisitStatus,
                  dealAmount,
                  dealTime: dealTime || new Date().toISOString(),
                  dealNotes,
                }
              : r
          ),
        }));
      },

      markVisitLost: (id, { lostReason }) => {
        set((state) => ({
          visitRecords: state.visitRecords.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'lost' as VisitStatus,
                  lostReason,
                }
              : r
          ),
        }));
      },

      addFollowUp: (recordData) => {
        const newRecord: FollowUpRecord = {
          ...recordData,
          id: generateId(),
          followTime: recordData.followTime || new Date().toISOString(),
        };
        set((state) => ({
          followUpRecords: [...state.followUpRecords, newRecord],
        }));

        if (recordData.intentionLevel) {
          get().updateVisitStatus(
            recordData.visitRecordId,
            'following',
            recordData.intentionLevel
          );
        }

        if (recordData.nextFollowTime) {
          const state = get();
          const visit = state.visitRecords.find((v) => v.id === recordData.visitRecordId);
          const visitor = visit ? state.visitors.find((v) => v.id === visit.visitorId) : undefined;

          if (visitor) {
            get().addReminder({
              visitRecordId: recordData.visitRecordId,
              visitorName: visitor.name,
              visitorPhone: visitor.phone,
              remindTime: recordData.nextFollowTime,
              note: '定期回访',
            });
          }
        }

        return newRecord;
      },

      getFollowUpsByVisit: (visitRecordId) => {
        return get()
          .followUpRecords.filter((f) => f.visitRecordId === visitRecordId)
          .sort((a, b) => new Date(b.followTime).getTime() - new Date(a.followTime).getTime());
      },

      addReminder: (reminderData) => {
        const newReminder: Reminder = {
          ...reminderData,
          id: generateId(),
          createdAt: new Date().toISOString(),
          isCompleted: false,
        };
        set((state) => ({
          reminders: [...state.reminders, newReminder],
        }));
        return newReminder;
      },

      getReminders: (consultantId) => {
        const state = get();
        let reminders = state.reminders;

        if (consultantId) {
          const visitIds = state.visitRecords
            .filter((r) => r.salesConsultantId === consultantId)
            .map((r) => r.id);
          reminders = reminders.filter((r) => visitIds.includes(r.visitRecordId));
        }

        return reminders.sort(
          (a, b) => new Date(a.remindTime).getTime() - new Date(b.remindTime).getTime()
        );
      },

      completeReminder: (id) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, isCompleted: true } : r
          ),
        }));
      },

      snoozeReminder: (id, minutes) => {
        const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, snoozeUntil } : r
          ),
        }));
      },

      getActiveReminders: (consultantId) => {
        const state = get();
        const now = new Date();
        const allReminders = state.getReminders(consultantId);

        return allReminders.filter((r) => {
          if (r.isCompleted) return false;
          const remindTime = new Date(r.remindTime);
          if (remindTime > now) return false;
          if (r.snoozeUntil && new Date(r.snoozeUntil) > now) return false;
          if (state.shownReminderIds.includes(r.id)) return false;
          return true;
        });
      },

      markReminderShown: (id) => {
        set((state) => ({
          shownReminderIds: state.shownReminderIds.includes(id)
            ? state.shownReminderIds
            : [...state.shownReminderIds, id],
        }));
      },

      getOverviewStats: () => {
        return get().getOverviewStatsByRange(getDefaultDateRange(30));
      },

      getConsultantStats: () => {
        return get().getConsultantStatsByRange(getDefaultDateRange(30));
      },

      getPurposeDistribution: () => {
        return get().getPurposeDistributionByRange(getDefaultDateRange(30));
      },

      getDailyVisits: (days) => {
        return get().getDailyVisitsByRange(getDefaultDateRange(days));
      },

      getOverviewStatsByRange: (range) => {
        const state = get();
        const records = state.visitRecords.filter((r) =>
          isInRange(r.visitTime, range)
        );

        const todayVisits = records.filter((r) => isToday(r.visitTime)).length;
        const weekVisits = records.filter((r) => isThisWeek(r.visitTime)).length;
        const totalVisits = records.length;
        const convertedCount = records.filter((r) => r.status === 'converted').length;
        const lostCount = records.filter((r) => r.status === 'lost').length;
        const conversionRate = totalVisits > 0 ? (convertedCount / totalVisits) * 100 : 0;
        const totalDealAmount = records
          .filter((r) => r.status === 'converted' && r.dealAmount)
          .reduce((sum, r) => sum + (r.dealAmount || 0), 0);

        const pendingFollowUps = state.reminders.filter(
          (r) => !r.isCompleted && isInRange(r.remindTime, range) && new Date(r.remindTime) <= new Date()
        ).length;

        return {
          todayVisits,
          weekVisits,
          totalVisits,
          conversionRate: Math.round(conversionRate * 10) / 10,
          pendingFollowUps,
          convertedCount,
          totalDealAmount,
          lostCount,
        };
      },

      getConsultantStatsByRange: (range) => {
        const state = get();
        const salesConsultants = state.consultants.filter((c) => c.role === 'sales');
        const recordsInRange = state.visitRecords.filter((r) =>
          isInRange(r.visitTime, range)
        );

        return salesConsultants.map((consultant) => {
          const visits = recordsInRange.filter(
            (r) => r.salesConsultantId === consultant.id
          );
          const convertedCount = visits.filter((r) => r.status === 'converted').length;
          const pendingCount = visits.filter((r) => r.status === 'pending').length;
          const followingCount = visits.filter((r) => r.status === 'following').length;
          const lostCount = visits.filter((r) => r.status === 'lost').length;
          const conversionRate = visits.length > 0 ? (convertedCount / visits.length) * 100 : 0;
          const totalDealAmount = visits
            .filter((r) => r.status === 'converted' && r.dealAmount)
            .reduce((sum, r) => sum + (r.dealAmount || 0), 0);

          return {
            consultantId: consultant.id,
            consultantName: consultant.name,
            totalVisits: visits.length,
            convertedCount,
            conversionRate: Math.round(conversionRate * 10) / 10,
            pendingCount,
            followingCount,
            lostCount,
            totalDealAmount,
          };
        }).sort((a, b) => b.totalVisits - a.totalVisits);
      },

      getPurposeDistributionByRange: (range) => {
        const state = get();
        const distribution: Record<VisitPurpose, number> = {
          consultation: 0,
          aftersale: 0,
          business: 0,
        };

        state.visitRecords
          .filter((r) => isInRange(r.visitTime, range))
          .forEach((r) => {
            distribution[r.purpose]++;
          });

        return (Object.keys(distribution) as VisitPurpose[]).map((purpose) => ({
          purpose,
          count: distribution[purpose],
          label: purposeLabels[purpose],
        }));
      },

      getDailyVisitsByRange: (range) => {
        const state = get();
        const result: DailyVisitData[] = [];

        const start = new Date(range.start);
        const end = new Date(range.end);
        end.setHours(23, 59, 59, 999);

        const cursor = new Date(start);
        while (cursor <= end) {
          const dayStart = new Date(cursor);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(cursor);
          dayEnd.setHours(23, 59, 59, 999);

          const dayRecords = state.visitRecords.filter((r) => {
            const visitDate = new Date(r.visitTime);
            return visitDate >= dayStart && visitDate <= dayEnd;
          });

          result.push({
            date: `${cursor.getMonth() + 1}/${cursor.getDate()}`,
            count: dayRecords.length,
            converted: dayRecords.filter((r) => r.status === 'converted').length,
          });

          cursor.setDate(cursor.getDate() + 1);
        }

        return result;
      },

      getExportDataByRange: (range) => {
        const state = get();
        const recordsInRange = state.visitRecords
          .filter((r) => isInRange(r.visitTime, range))
          .sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());

        return recordsInRange.map((record) => {
          const visitor = state.visitors.find((v) => v.id === record.visitorId);
          const consultant = state.consultants.find(
            (c) => c.id === record.salesConsultantId
          );
          const followUps = state.followUpRecords.filter(
            (f) => f.visitRecordId === record.id
          );

          const statusText =
            record.status === 'pending'
              ? '待跟进'
              : record.status === 'following'
              ? '跟进中'
              : record.status === 'converted'
              ? '已成交'
              : '已流失';

          return {
            访客姓名: visitor?.name || '-',
            手机号码: visitor?.phone || '-',
            来访时间: new Date(record.visitTime).toLocaleString('zh-CN'),
            来访事由: purposeLabels[record.purpose],
            对接顾问: consultant?.name || '-',
            状态: statusText,
            意向等级: record.intentionLevel || '-',
            跟进次数: followUps.length,
            成交金额: record.dealAmount ? `¥${record.dealAmount.toLocaleString()}` : '-',
            成交时间: record.dealTime ? new Date(record.dealTime).toLocaleString('zh-CN') : '-',
            成交备注: record.dealNotes || '-',
            流失原因: record.lostReason || '-',
          };
        });
      },

      resetData: () => {
        set({
          visitors: mockVisitors,
          visitRecords: mockVisitRecords,
          followUpRecords: mockFollowUpRecords,
          reminders: mockReminders,
          shownReminderIds: [],
        });
      },
    }),
    {
      name: 'visitor-tracking-storage-v2',
      partialize: (state) => ({
        visitors: state.visitors,
        visitRecords: state.visitRecords,
        followUpRecords: state.followUpRecords,
        reminders: state.reminders,
        shownReminderIds: state.shownReminderIds,
      }),
    }
  )
);

export { getDefaultDateRange, purposeLabels };
