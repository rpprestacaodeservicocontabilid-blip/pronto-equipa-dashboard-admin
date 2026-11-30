import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../core/api/api-error';

export function identityErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    const message = (typeof body?.error === 'string' ? body.error : body?.error?.message) ?? body?.message;
    if (message === 'Use the dedicated security procedures for platform administrators.') {
      return $localize`:@@identity-protected-account:Platform administrator accounts use dedicated security procedures.`;
    }
    if (message === 'Resolve the underlying account status before restoring access.') {
      return $localize`:@@identity-resolve-status-first:Resolve the underlying account status first.`;
    }
    switch (error.status) {
      case 0:
      case 403:
      case 429: return apiErrorMessage(error);
      case 401: return $localize`:@@identity-sign-in-required:Sign in again to continue.`;
      case 404: return $localize`:@@identity-not-found:The identity could not be found.`;
      case 400:
      case 422: return $localize`:@@identity-invalid-data:Check the identity details and try again.`;
      case 409: return $localize`:@@identity-account-conflict:The current account status prevents this operation. Refresh and try again.`;
    }
  }
  return $localize`:@@identity-operation-failed:The identity operation could not be completed. Try again.`;
}
