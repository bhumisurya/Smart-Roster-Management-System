export type OperatingRule =
  | '365_DAYS'
  | 'DAILY_NO_HOLIDAYS'
  | 'NO_SUNDAYS_NO_HOLIDAYS';

export interface Pod {
  id: string;
  name: string;
  leadId: string;
  description?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  podId: string;
  isPodLead?: boolean;
  preferredWeeklyOff: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  skills: string[];
  email: string;
}

export interface BrandProcessRule {
  process: string;
  operatingRule: OperatingRule;
  minStaff: number;
}

export interface Brand {
  id: string;
  name: string;
  podId: string;
  processes: BrandProcessRule[];
}

export interface Assignment {
  id: string;
  employeeId: string;
  brandId: string;
  processes: string[];
  isPrimary?: boolean;
}

export type LeaveType = 'PLANNED_LEAVE' | 'COMP_OFF' | 'UNPLANNED_LEAVE';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  type: LeaveType;
  status: 'APPROVED' | 'PENDING';
  reason?: string;
}

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  name: string;
}

export type DayStatus =
  | 'WORK'
  | 'WEEKLY_OFF'
  | 'PUBLIC_HOLIDAY'
  | 'PLANNED_LEAVE'
  | 'COMP_OFF'
  | 'UNPLANNED_LEAVE';

export interface RosterEntry {
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: DayStatus;
  brandIds: string[];
  processes: string[];
  isManualOverride?: boolean;
  note?: string;
}

export type ConflictSeverity = 'CRITICAL' | 'WARNING';

export type ConflictType =
  | 'COVERAGE_GAP'
  | 'INSUFFICIENT_STAFF'
  | 'PREFERENCE_OVERRIDDEN'
  | 'MULTI_BRAND_IMPACT'
  | 'NO_ASSIGNED_EMPLOYEE';

export interface BackupCandidate {
  employeeId: string;
  name: string;
  role: string;
  podId: string;
  isSamePod: boolean;
  score: number;
  reason: string;
}

export interface RosterConflict {
  id: string;
  date: string;
  severity: ConflictSeverity;
  type: ConflictType;
  brandId?: string;
  process?: string;
  employeeId?: string;
  requiredStaff?: number;
  actualStaff?: number;
  message: string;
  suggestedResolution?: string;
  backupCandidates?: BackupCandidate[];
}

export interface MonthlyRoster {
  month: string; // YYYY-MM
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: string;
  entries: Record<string, RosterEntry>; // key: `${employeeId}_${date}`
  conflicts: RosterConflict[];
  generatedAt: string;
}

export interface AppState {
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  leaves: LeaveRequest[];
  holidays: PublicHoliday[];
  processesCatalog: string[];
  selectedMonth: string; // YYYY-MM
  roster: MonthlyRoster | null;
}
