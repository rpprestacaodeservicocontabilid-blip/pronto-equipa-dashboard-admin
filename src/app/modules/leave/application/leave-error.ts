import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../../core/api/api-error';

function code(error: HttpErrorResponse): string | undefined {
  return error.error?.error?.code ?? error.error?.code;
}

export function isLeaveVersionConflict(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 409
    && (code(error) === 'LEAVE_VERSION_CONFLICT' || /version|concurrent/i.test(apiErrorMessage(error)));
}

export function leaveErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return apiErrorMessage(error);
  switch (code(error)) {
    case 'LEAVE_NOT_FOUND': return $localize`:@@leave-the-requested-leave-record-could-not-be-found:The requested leave record could not be found.`;
    case 'LEAVE_ACCOUNT_EXISTS': return $localize`:@@leave-account-already-exists:This employee already has a leave account.`;
    case 'INSUFFICIENT_BALANCE': return $localize`:@@leave-insufficient-balance:The available leave balance is insufficient.`;
    case 'INVALID_LEAVE_TRANSITION': return $localize`:@@leave-the-leave-record-conflicts-with-its-current-state:The leave record conflicts with its current state.`;
    case 'LEAVE_PERIOD_OVERLAP': return $localize`:@@leave-period-overlap:The period overlaps another active leave request.`;
    case 'SELF_APPROVAL_FORBIDDEN': return $localize`:@@leave-self-approval:The person who created the request cannot approve it.`;
    case 'LEAVE_VERSION_CONFLICT': return $localize`:@@leave-version-conflict:The request was changed by another operation. Reload it before continuing.`;
    case 'LEAVE_ALREADY_RECONCILED': return $localize`:@@leave-balance-reconciled:The leave balance has already been reconciled for this request.`;
  }
  switch (apiErrorMessage(error)) {
    case "Employee not found": return $localize`:@@leave-employee-not-found:The selected employee could not be found.`;
    case "Balance adjustments require a reason.": return $localize`:@@leave-adjustment-reason-required:Balance adjustments require a reason.`;
    case "Rejections require a justification.": return $localize`:@@leave-rejection-justification-required:Rejections require a justification.`;
    case "A leave request requires at least one period.": return $localize`:@@leave-period-required:A leave request requires at least one period.`;
    case "An operation with this Idempotency-Key is already in progress.": return $localize`:@@leave-operation-in-progress:This operation is already in progress. Try again shortly.`;
    case 'No active contract covers the requested leave period.': return $localize`:@@leave-no-active-contract-covers-the-requested-leave-period:No active contract covers the requested leave period.`;
    case 'No active contract covers the rescheduled leave period.': return $localize`:@@leave-no-active-contract-covers-the-rescheduled-leave-period:No active contract covers the rescheduled leave period.`;
    case 'Leave periods must contain working days.': return $localize`:@@leave-leave-periods-must-contain-working-days:Leave periods must contain working days.`;
    case 'An interruption requires a reason.': return $localize`:@@leave-an-interruption-requires-a-reason:An interruption requires a reason.`;
  }
  switch (error.status) {
    case 0: case 403: case 429: return apiErrorMessage(error);
    case 401: return $localize`:@@leave-sign-in-required:Sign in again to continue.`;
    case 400: case 422: return $localize`:@@leave-check-the-leave-details-and-try-again:Check the leave details and try again.`;
    case 404: return $localize`:@@leave-the-requested-leave-record-could-not-be-found:The requested leave record could not be found.`;
    case 409: return $localize`:@@leave-the-leave-record-conflicts-with-its-current-state:The leave record conflicts with its current state.`;
    default: return $localize`:@@leave-could-not-complete-the-leave-request-try-again:Could not complete the leave request. Try again.`;
  }
}
