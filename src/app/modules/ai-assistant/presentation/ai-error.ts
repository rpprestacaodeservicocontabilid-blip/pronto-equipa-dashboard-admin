import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../../core/api/api-error';

export function aiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    const message = (typeof body?.error === 'string' ? body.error : body?.error?.message) ?? body?.message;
    switch (message) {
      case "The provider code cannot be changed.": return $localize`:@@ai-assistant-the-provider-code-cannot-be-changed:The provider code cannot be changed.`;
      case "Select another default model before disabling this provider.": return $localize`:@@ai-assistant-select-another-default-model-before-disabling-this-provider:Select another default model before disabling this provider.`;
      case "The provider and model code cannot be changed.": return $localize`:@@ai-assistant-the-provider-and-model-code-cannot-be-changed:The provider and model code cannot be changed.`;
      case "Enable the provider before configuring an active model.": return $localize`:@@ai-assistant-enable-the-provider-before-configuring-an-active-model:Enable the provider before configuring an active model.`;
      case "A default model must be active.": return $localize`:@@ai-assistant-a-default-model-must-be-active:A default model must be active.`;
      case "A newer draft exists. Review it before publishing.": return $localize`:@@ai-assistant-a-newer-draft-exists-review-it-before-publishing:A newer draft exists. Review it before publishing.`;
      case "Only drafts or tested versions can be published.": return $localize`:@@ai-assistant-only-drafts-or-tested-versions-can-be-published:Only drafts or tested versions can be published.`;
      case "Invalid incident status transition.": return $localize`:@@ai-assistant-invalid-incident-status-transition:Invalid incident status transition.`;
      case "The incident status has changed. Refresh before updating.": return $localize`:@@ai-assistant-the-incident-status-has-changed-refresh-before-updating:The incident status has changed. Refresh before updating.`;
      case "This configuration already exists. Refresh the list.": return $localize`:@@ai-assistant-this-configuration-already-exists-refresh-the-list:This configuration already exists. Refresh the list.`;
    }
    switch (error.status) {
      case 0:
      case 403:
      case 429: return apiErrorMessage(error);
      case 400:
      case 422: return $localize`:@@ai-assistant-check-the-submitted-details-and-try-again:Check the submitted details and try again.`;
      case 401: return $localize`:@@ai-assistant-sign-in-again-to-continue:Sign in again to continue.`;
      case 404: return $localize`:@@ai-assistant-the-requested-record-could-not-be-found:The requested record could not be found.`;
      case 409: return $localize`:@@ai-assistant-the-record-has-a-conflict-refresh-and-try-again:The record has a conflict. Refresh and try again.`;
    }
  }
  return $localize`:@@ai-assistant-the-assistant-operation-could-not-be-completed-try-again:The assistant operation could not be completed. Try again.`;
}
