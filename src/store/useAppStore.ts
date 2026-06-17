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
  
  setCurrentUser: (user: SalesConsultant | null) => void;
  
  addVisitor: (visitor: Omit<Visitor, 'id' | 'createdAt'>) => Visitor;
  getVisitorByPhone: (phone: string) => Visitor | undefined;
  getVisitorById: (id: string) => Visitor | undefined;
  
  addVisitRecord: (record: Omit<VisitRecord, 'id' | 'status'> & { status?: VisitStatus }) => VisitRecord;
  getVisitRecordsByConsultant: (consultantId: string) => VisitRecordWithDetails[];
  getVisitRecordById: (id: string) => VisitRecordWithDetails | undefined;
  getVisitorVisits: (visitorId: string) => VisitRecordWithDetails[];
  updateVisitStatus: (id: string, status: VisitStatus, intentionLevel?: IntentionLevel) => void;
  
  addFollowUp: (record: Omit<FollowUpRecord, 'id' | 'followTime'> & { followTime?: string }) => FollowUpRecord;
  getFollowUpsByVisit: (visitRecordId: string) => FollowUpRecord[];
  
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'isCompleted'>) => Reminder;
  getReminders: (consultantId?: string) => Reminder[];
  completeReminder: (id: string) => void;
  
  getOverviewStats: () => OverviewStats;
  getConsultantStats: () => ConsultantStats[];
  getPurposeDistribution: () => PurposeDistribution[];
  getDailyVisits: (days: number) => DailyVisitData[];
  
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

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      visitors: mockVisitors,
      visitRecords: mockVisitRecords,
      followUpRecords: mockFollowUpRecords,
      reminders: mockReminders,
      consultants: mockConsultants,

      setCurrentUser: (user) => set({ currentUser: user }),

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
        
        return records.map((record) => {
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
        }).sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
      },

      getVisitRecordById: (id) => {
        const state = get();
        const record = state.visitRecords.find((r) => r.id === id);
        if (!record) return undefined;
        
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
      },

      getVisitorVisits: (visitorId) => {
        const state = get();
        const records = state.visitRecords.filter((r) => r.visitorId === visitorId);
        
        return records.map((record) => {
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
        }).sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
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

      getOverviewStats: () => {
        const state = get();
        const records = state.visitRecords;
        
        const todayVisits = records.filter((r) => isToday(r.visitTime)).length;
        const weekVisits = records.filter((r) => isThisWeek(r.visitTime)).length;
        const totalVisits = records.length;
        const convertedCount = records.filter((r) => r.status === 'converted').length;
        const conversionRate = totalVisits > 0 ? (convertedCount / totalVisits) * 100 : 0;
        
        const pendingFollowUps = state.reminders.filter(
          (r) => !r.isCompleted && new Date(r.remindTime) <= new Date()
        ).length;
        
        return {
          todayVisits,
          weekVisits,
          totalVisits,
          conversionRate: Math.round(conversionRate * 10) / 10,
          pendingFollowUps,
          convertedCount,
        };
      },

      getConsultantStats: () => {
        const state = get();
        const salesConsultants = state.consultants.filter((c) => c.role === 'sales');
        
        return salesConsultants.map((consultant) => {
          const visits = state.visitRecords.filter(
            (r) => r.salesConsultantId === consultant.id
          );
          const convertedCount = visits.filter((r) => r.status === 'converted').length;
          const pendingCount = visits.filter((r) => r.status === 'pending').length;
          const followingCount = visits.filter((r) => r.status === 'following').length;
          const conversionRate = visits.length > 0 ? (convertedCount / visits.length) * 100 : 0;
          
          return {
            consultantId: consultant.id,
            consultantName: consultant.name,
            totalVisits: visits.length,
            convertedCount,
            conversionRate: Math.round(conversionRate * 10) / 10,
            pendingCount,
            followingCount,
          };
        }).sort((a, b) => b.totalVisits - a.totalVisits);
      },

      getPurposeDistribution: () => {
        const state = get();
        const distribution: Record<VisitPurpose, number> = {
          consultation: 0,
          aftersale: 0,
          business: 0,
        };
        
        state.visitRecords.forEach((r) => {
          distribution[r.purpose]++;
        });
        
        return (Object.keys(distribution) as VisitPurpose[]).map((purpose) => ({
          purpose,
          count: distribution[purpose],
          label: purposeLabels[purpose],
        }));
      },

      getDailyVisits: (days) => {
        const state = get();
        const result: DailyVisitData[] = [];
        
        for (let i = days - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          date.setHours(0, 0, 0, 0);
          
          const nextDate = new Date(date);
          nextDate.setDate(nextDate.getDate() + 1);
          
          const count = state.visitRecords.filter((r) => {
            const visitDate = new Date(r.visitTime);
            return visitDate >= date && visitDate < nextDate;
          }).length;
          
          result.push({
            date: `${date.getMonth() + 1}/${date.getDate()}`,
            count,
          });
        }
        
        return result;
      },

      resetData: () => {
        set({
          visitors: mockVisitors,
          visitRecords: mockVisitRecords,
          followUpRecords: mockFollowUpRecords,
          reminders: mockReminders,
        });
      },
    }),
    {
      name: 'visitor-tracking-storage',
      partialize: (state) => ({
        visitors: state.visitors,
        visitRecords: state.visitRecords,
        followUpRecords: state.followUpRecords,
        reminders: state.reminders,
      }),
    }
  )
);
