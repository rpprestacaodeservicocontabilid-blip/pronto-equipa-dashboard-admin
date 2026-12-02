export type AbsenceStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type AbsenceEffect = 'UNCONFIRMED' | 'NO_LOSS' | 'LOSS';
export type AbsenceQualification = 'UNCLASSIFIED' | 'JUSTIFIED' | 'UNJUSTIFIED';
export type AbsencePolicy = 'FIXED' | 'ATTENDANCE' | 'UNCONFIRMED';

export interface AbsenceFields {
  reason: string;
  startDate: string;
  endDate: string;
  duration: string;
  unit: 'DAYS' | 'HOURS';
  qualification: AbsenceQualification;
  attachmentIds: string[];
}

export interface Absence extends AbsenceFields {
  id: string;
  employeeId: string;
  version: number;
  status: AbsenceStatus;
  effect: AbsenceEffect;
}

export interface AbsenceLossTerms {
  weeklyMinutes: number;
  dailyMinutes: number;
  workingDays?: number;
  mealPolicy: AbsencePolicy;
  transportPolicy: AbsencePolicy;
}

export type AbsenceReview = { foundation: string } &
  ({ effect: 'NO_LOSS' } | ({ effect: 'LOSS' } & AbsenceLossTerms));

export interface AbsenceHistory {
  absence: Absence;
  conferences: { id: string; version: number; absenceVersion: number; current: boolean;
    conference: AbsenceReview; minutes: number | null }[];
}

export interface AbsenceAlert {
  month: string;
  year: string;
  monthDays: number;
  yearDays: number;
  level: 'NONE' | 'NEAR' | 'REVIEW';
  pendingIds: string[];
  unallocatedToMonthIds: string[];
}
