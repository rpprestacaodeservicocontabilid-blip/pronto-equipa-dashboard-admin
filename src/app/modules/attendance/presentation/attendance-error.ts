import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../../core/api/api-error';

const known = new Map<string, () => string>([
  ['An IN punch is already open for this work date.', () => $localize`:@@attendance-an-in-punch-is-already-open-for-this-work-date:An IN punch is already open for this work date.`],
  ['OUT punch requires an open work interval.', () => $localize`:@@attendance-out-punch-requires-an-open-work-interval:OUT punch requires an open work interval.`],
  ['BREAK_START requires an open work interval.', () => $localize`:@@attendance-break-start-requires-an-open-work-interval:BREAK_START requires an open work interval.`],
  ['BREAK_END requires an open break.', () => $localize`:@@attendance-break-end-requires-an-open-break:BREAK_END requires an open break.`],
  ['Unsupported attendance punch type.', () => $localize`:@@attendance-unsupported-attendance-punch-type:Unsupported attendance punch type.`],
  ['A valid date in YYYY-MM-DD format is required.', () => $localize`:@@attendance-a-valid-date-in-yyyy-mm-dd-format-is-required:A valid date in YYYY-MM-DD format is required.`],
  ['Invalid punch timestamp.', () => $localize`:@@attendance-invalid-punch-timestamp:Invalid punch timestamp.`],
  ['Invalid corrected punch timestamp.', () => $localize`:@@attendance-invalid-corrected-punch-timestamp:Invalid corrected punch timestamp.`],
  ['The idempotency key was already used for a different punch.', () => $localize`:@@attendance-the-idempotency-key-was-already-used-for-a-different-punch:The idempotency key was already used for a different punch.`],
  ['Punch idempotency key or external reference already exists.', () => $localize`:@@attendance-punch-idempotency-key-or-external-reference-already-exists:Punch idempotency key or external reference already exists.`],
  ['Only pending occurrences can be justified.', () => $localize`:@@attendance-only-pending-occurrences-can-be-justified:Only pending occurrences can be justified.`],
  ['Justification has already been decided.', () => $localize`:@@attendance-justification-has-already-been-decided:Justification has already been decided.`],
  ['A user cannot decide their own attendance justification.', () => $localize`:@@attendance-a-user-cannot-decide-their-own-attendance-justification:A user cannot decide their own attendance justification.`],
  ['Rectifications are only allowed for a closed attendance period.', () => $localize`:@@attendance-rectifications-are-only-allowed-for-a-closed-attendance-period:Rectifications are only allowed for a closed attendance period.`],
  ['Correction has already been decided.', () => $localize`:@@attendance-correction-has-already-been-decided:Correction has already been decided.`],
  ['A user cannot approve their own attendance correction.', () => $localize`:@@attendance-a-user-cannot-approve-their-own-attendance-correction:A user cannot approve their own attendance correction.`],
  ['Attendance periods cannot overlap.', () => $localize`:@@attendance-attendance-periods-cannot-overlap:Attendance periods cannot overlap.`],
  ['Validate the attendance period before closing it.', () => $localize`:@@attendance-validate-the-attendance-period-before-closing-it:Validate the attendance period before closing it.`],
  ['Only open or reviewable attendance periods can be validated.', () => $localize`:@@attendance-only-open-or-reviewable-attendance-periods-can-be-validated:Only open or reviewable attendance periods can be validated.`],
  ['Attendance tolerances must be non-negative integer minutes.', () => $localize`:@@attendance-attendance-tolerances-must-be-non-negative-integer-minutes:Attendance tolerances must be non-negative integer minutes.`],
  ['Import must contain between 1 and 5000 punches.', () => $localize`:@@attendance-import-must-contain-between-1-and-5000-punches:Import must contain between 1 and 5000 punches.`],
  ['Attendance records in a closed period cannot be changed.', () => $localize`:@@attendance-attendance-records-in-a-closed-period-cannot-be-changed:Attendance records in a closed period cannot be changed.`],
  ['Employee not found', () => $localize`:@@attendance-employee-not-found:Employee not found`],
  ['Company not found', () => $localize`:@@attendance-company-not-found:Company not found`],
  ['Invalid quotation in the CSV file.', () => $localize`:@@attendance-invalid-quotation-in-the-csv-file:Invalid quotation in the CSV file.`],
  ['The CSV contains an unclosed quoted field.', () => $localize`:@@attendance-the-csv-contains-an-unclosed-quoted-field:The CSV contains an unclosed quoted field.`],
  ['Use a CSV with a header and at least one row.', () => $localize`:@@attendance-use-a-csv-with-a-header-and-at-least-one-row:Use a CSV with a header and at least one row.`],
  ['Import up to 5,000 rows per file.', () => $localize`:@@attendance-import-up-to-5-000-rows-per-file:Import up to 5,000 rows per file.`],
  ['Period start date must be on or before its end date.', () => $localize`:@@attendance-the-start-date-must-be-on-or-before-the-end-date:The start date must be on or before the end date.`],
  ['Report start date must be on or before its end date.', () => $localize`:@@attendance-the-start-date-must-be-on-or-before-the-end-date:The start date must be on or before the end date.`],
]);

function knownMessage(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const blocking = /^Cannot close period with (\d+) pending items, (\d+) uncalculated employee days and (\d+) stale calculations\.$/.exec(value);
  if (blocking) {
    const [, pending, unready, stale] = blocking;
    return $localize`:@@attendance-close-blockers:Period closure blocked. Pending items: ${pending}:PENDING:. Employee-days to calculate: ${unready}:UNREADY:. Calculations to update: ${stale}:STALE:.`;
  }
  return known.get(value)?.();
}

export function attendanceImportError(value: string | undefined): string {
  return value ? knownMessage(value) ?? $localize`:@@attendance-the-imported-row-could-not-be-processed:The imported row could not be processed.` : '—';
}

export function attendanceErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    if (error instanceof RangeError) return $localize`:@@attendance-invalid-punch-timestamp:Invalid punch timestamp.`;
    return error instanceof Error ? knownMessage(error.message) ?? error.message : apiErrorMessage(error);
  }
  const body = error.error;
  const specific = knownMessage(typeof body?.error === 'string' ? body.error : body?.error?.message ?? body?.message ?? body);
  if (specific) return specific;
  switch (error.status) {
    case 0:
    case 403:
    case 429: return apiErrorMessage(error);
    case 400:
    case 422: return $localize`:@@attendance-check-the-attendance-details-and-try-again:Check the attendance details and try again.`;
    case 401: return $localize`:@@attendance-sign-in-again-to-continue:Sign in again to continue.`;
    case 404: return $localize`:@@attendance-the-requested-attendance-record-could-not-be-found:The requested attendance record could not be found.`;
    case 409: return $localize`:@@attendance-the-record-conflicts-with-its-current-state-refresh-and-try-again:The record conflicts with its current state. Refresh and try again.`;
    default: return $localize`:@@attendance-could-not-complete-the-attendance-operation-try-again:Could not complete the attendance operation. Try again.`;
  }
}
