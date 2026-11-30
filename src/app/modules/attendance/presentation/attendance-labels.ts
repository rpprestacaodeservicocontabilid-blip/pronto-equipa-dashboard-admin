import { PUNCH_TYPES } from '../domain/attendance.models';

const labels: Readonly<Partial<Record<string, string>>> = {
  ...PUNCH_TYPES,
  BREAK_END_OR_OUT: $localize`:@@attendance-break-end-or-clock-out:Break end or clock out`,
  ABSENCE_UNCLASSIFIED: $localize`:@@attendance-unclassified-absence:Unclassified absence`,
  ABSENT: $localize`:@@attendance-absent:Absent`,
  ACTIVE: $localize`:@@attendance-active:Active`,
  APPROVED: $localize`:@@attendance-approved:Approved`,
  CANCELLED: $localize`:@@attendance-cancelled:Cancelled`,
  CLOSED: $localize`:@@attendance-closed:Closed`,
  COMPLETED_WITH_ERRORS: $localize`:@@attendance-completed-with-errors:Completed with errors`,
  COMPLETED: $localize`:@@attendance-completed:Completed`,
  CORRECTION: $localize`:@@attendance-correction:Correction`,
  DAY: $localize`:@@attendance-workday:Workday`,
  DEVICE: $localize`:@@attendance-device:Device`,
  EARLY_DEPARTURE: $localize`:@@attendance-early-departure:Early departure`,
  ERROR: $localize`:@@attendance-error:Error`,
  IMMUTABLE: $localize`:@@attendance-locked:Locked`,
  IMPORT_BATCH: $localize`:@@attendance-import-batch:Import batch`,
  IMPORT_ITEM: $localize`:@@attendance-import-item:Import item`,
  IMPORT: $localize`:@@attendance-import:Import`,
  IMPORTED: $localize`:@@attendance-imported-record:Imported record`,
  INCOMPLETE: $localize`:@@attendance-incomplete:Incomplete`,
  INCONSISTENT_PUNCHES: $localize`:@@attendance-inconsistent-punches:Inconsistent punches`,
  JUSTIFICATION: $localize`:@@attendance-justification:Justification`,
  LATE_ARRIVAL: $localize`:@@attendance-late-arrival:Late arrival`,
  MANUAL: $localize`:@@attendance-manual:Manual`,
  MISSING_PUNCH: $localize`:@@attendance-missing-punch:Missing punch`,
  OCCURRENCE: $localize`:@@attendance-occurrence:Occurrence`,
  OPEN: $localize`:@@attendance-open:Open`,
  PARTIAL: $localize`:@@attendance-partial:Partial`,
  PENDING: $localize`:@@attendance-pending:Pending`,
  PERIOD: $localize`:@@attendance-period:Period`,
  POLICY: $localize`:@@attendance-policy:Policy`,
  PRESENT: $localize`:@@attendance-present:Present`,
  PROCESSING: $localize`:@@attendance-processing:Processing`,
  READY_TO_CLOSE: $localize`:@@attendance-ready-to-close:Ready to close`,
  RECTIFICATION_PENDING: $localize`:@@attendance-rectification-pending:Rectification pending`,
  RECTIFICATION: $localize`:@@attendance-rectification:Rectification`,
  REJECTED: $localize`:@@attendance-rejected:Rejected`,
  REST_DAY: $localize`:@@attendance-rest-day:Rest day`,
  RETURNED: $localize`:@@attendance-returned:Returned`,
  SNAPSHOT: $localize`:@@attendance-snapshot:Snapshot`,
  STALE: $localize`:@@attendance-needs-recalculation:Needs recalculation`,
  SUPERSEDED: $localize`:@@attendance-superseded:Superseded`,
  UNDER_REVIEW: $localize`:@@attendance-under-review:Under review`,
  SUCCESS: $localize`:@@attendance-success:Success`,
  FAILURE: $localize`:@@attendance-failure:Failure`,
  DENIED: $localize`:@@attendance-denied:Denied`,
  PUNCH: $localize`:@@attendance-punch:Punch`,
  RECORDED: $localize`:@@attendance-recorded:Recorded`,
  CALCULATED: $localize`:@@attendance-computed:Computed`,
  SUBMITTED: $localize`:@@attendance-submission:Submission`,
  REQUESTED: $localize`:@@attendance-requested:Requested`,
  OPENED: $localize`:@@attendance-opened:Opened`,
  VALIDATED: $localize`:@@attendance-validated:Validated`,
  CHANGED: $localize`:@@attendance-changed:Changed`,
  FAILED: $localize`:@@attendance-failure:Failure`,
};

export function attendanceLabel(value: string | null | undefined): string {
  return value ? labels[value.toUpperCase()] ?? value : '—';
}

export function attendanceAuditLabel(value: string): string {
  const [module, resource, action, ...rest] = value.split('.');
  if (module !== 'attendance' || !resource || !action || rest.length) return value;
  const entity = labels[resource.toUpperCase()];
  const outcome = labels[action.toUpperCase()];
  return entity && outcome ? entity + ' · ' + outcome : value;
}
