export type UserRole = 'reception' | 'sales' | 'manager';

export type VisitPurpose = 'consultation' | 'aftersale' | 'business';

export type VisitStatus = 'pending' | 'following' | 'converted' | 'lost';

export type IntentionLevel = 'A' | 'B' | 'C' | 'D';

export interface DateRange {
  start: string;
  end: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

export interface VisitRecord {
  id: string;
  visitorId: string;
  visitTime: string;
  purpose: VisitPurpose;
  salesConsultantId: string;
  status: VisitStatus;
  intentionLevel?: IntentionLevel;
  notes?: string;
  dealAmount?: number;
  dealTime?: string;
  dealNotes?: string;
  lostReason?: string;
}

export interface FollowUpRecord {
  id: string;
  visitRecordId: string;
  content: string;
  followTime: string;
  intentionLevel?: IntentionLevel;
  nextFollowTime?: string;
  createdBy: string;
}

export interface SalesConsultant {
  id: string;
  name: string;
  avatar?: string;
  role: UserRole;
}

export interface Reminder {
  id: string;
  visitRecordId: string;
  visitorName: string;
  visitorPhone: string;
  remindTime: string;
  isCompleted: boolean;
  createdAt: string;
  note?: string;
  snoozeUntil?: string;
}

export interface VisitorWithVisits extends Visitor {
  visits: VisitRecordWithDetails[];
}

export interface VisitRecordWithDetails extends VisitRecord {
  visitorName: string;
  visitorPhone: string;
  consultantName: string;
  followUps: FollowUpRecord[];
}

export interface ConsultantStats {
  consultantId: string;
  consultantName: string;
  totalVisits: number;
  convertedCount: number;
  conversionRate: number;
  pendingCount: number;
  followingCount: number;
  lostCount: number;
  totalDealAmount: number;
}

export interface OverviewStats {
  todayVisits: number;
  weekVisits: number;
  totalVisits: number;
  conversionRate: number;
  pendingFollowUps: number;
  convertedCount: number;
  totalDealAmount: number;
  lostCount: number;
}

export interface PurposeDistribution {
  purpose: VisitPurpose;
  count: number;
  label: string;
}

export interface DailyVisitData {
  date: string;
  count: number;
  converted: number;
}
