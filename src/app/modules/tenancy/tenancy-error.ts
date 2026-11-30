import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../core/api/api-error';

export function tenancyErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    const message = (typeof body?.error === 'string' ? body.error : body?.error?.message) ?? body?.message;
    switch (message) {
      case 'Company is suspended.': return $localize`:@@tenancy-suspended-edit:A suspended company’s profile cannot be edited.`;
      case 'Company is already suspended.': return $localize`:@@tenancy-already-suspended:The company is already suspended.`;
      case 'Company is already active.': return $localize`:@@tenancy-already-active:The company is already active.`;
      case 'Company name is required.': return $localize`:@@tenancy-company-name-required:Enter the company’s legal name.`;
      case 'Company name must not exceed 150 characters.': return $localize`:@@tenancy-company-name-too-long:The company’s legal name must not exceed 150 characters.`;
    }
    switch (error.status) {
      case 0:
      case 403:
      case 429: return apiErrorMessage(error);
      case 401: return $localize`:@@tenancy-authentication-required:Sign in again to continue.`;
      case 404: return $localize`:@@tenancy-company-not-found:The requested company could not be found.`;
      case 400:
      case 422: return $localize`:@@tenancy-invalid-data:Check the company details and try again.`;
      case 409: return $localize`:@@tenancy-conflict:The company’s current state prevents this operation. Refresh and try again.`;
    }
  }
  return $localize`:@@tenancy-operation-failed:The company operation could not be completed. Try again.`;
}
