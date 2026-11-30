import { LeaveAccount, MovementType } from '../domain/leave.models';

export const LEAVE_ACCOUNT_STATUSES: Record<LeaveAccount['status'], string> = {
  ACTIVE: $localize`:@@leave-active:Active`,
  CLOSED: $localize`:@@leave-closed:Closed`,
};

export const LEAVE_MOVEMENT_LABELS: Record<MovementType, string> = {
  ACCRUAL: $localize`:@@leave-accrual:Accrual`,
  ADJUSTMENT: $localize`:@@leave-adjustment:Adjustment`,
  RESERVATION: $localize`:@@leave-reservation:Reservation`,
  RELEASE: $localize`:@@leave-release:Release`,
  USAGE: $localize`:@@leave-usage:Usage`,
};

export const LEAVE_AUDIT_OUTCOMES: Readonly<Partial<Record<string, string>>> = {
  SUCCESS: $localize`:@@leave-success:Success`,
  FAILURE: $localize`:@@leave-failure:Failure`,
  DENIED: $localize`:@@leave-denied:Denied`,
  PARTIAL: $localize`:@@leave-partial:Partial`,
  CANCELLED: $localize`:@@leave-cancelled:Cancelled`,
};

export const LEAVE_AUDIT_ACTIONS: Readonly<Partial<Record<string, string>>> = {
  'leave.account_created': $localize`:@@leave-account-created:Account created`,
  'leave.request_created': $localize`:@@leave-request-created:Request created`,
  'leave.request_draft_updated': $localize`:@@leave-draft-updated:Draft updated`,
  'leave.request_submitted': $localize`:@@leave-request-submitted:Request submitted`,
  'leave.request_approved': $localize`:@@leave-request-approved:Request approved`,
  'leave.request_rejected': $localize`:@@leave-request-rejected:Request rejected`,
  'leave.request_returned': $localize`:@@leave-request-returned:Request returned`,
  'leave.request_cancelled': $localize`:@@leave-request-cancelled:Request cancelled`,
  'leave.request_rescheduled': $localize`:@@leave-request-rescheduled:Request rescheduled`,
  'leave.request_started': $localize`:@@leave-leave-started:Leave started`,
  'leave.request_interrupted': $localize`:@@leave-leave-interrupted:Leave interrupted`,
  'leave.request_completed': $localize`:@@leave-leave-completed:Leave completed`,
  'leave.entitlement_accrued': $localize`:@@leave-entitlement-recorded:Entitlement recorded`,
  'leave.balance_adjusted': $localize`:@@leave-adjustment-recorded:Adjustment recorded`,
  'leave.entitlement_recalculated': $localize`:@@leave-entitlement-recalculated:Entitlement recalculated`,
};
