import { HttpErrorResponse } from '@angular/common/http';

type NotificationOperation = 'load' | 'write' | 'export';

export function notificationError(error: unknown, operation: NotificationOperation = 'load'): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 0:
        return $localize`:@@notifications-error-offline:Could not connect to PRONTOEQUIPAS. Check your connection and try again.`;
      case 401:
        return $localize`:@@notifications-error-session:Your session has expired. Sign in again to continue.`;
      case 403:
        return $localize`:@@notifications-error-forbidden:You do not have permission to perform this notification action.`;
      case 404:
        return $localize`:@@notifications-error-not-found:The requested notification resource was not found. Refresh the view and try again.`;
      case 409:
        return $localize`:@@notifications-error-conflict:The request conflicts with the current state. Refresh the view and check the record before trying again.`;
      case 400:
      case 422:
        return $localize`:@@notifications-error-invalid:The service could not accept the request. Check the information you entered and try again.`;
      case 429:
        return $localize`:@@notifications-error-rate-limit:Too many requests. Wait a moment and try again.`;
    }
  }
  switch (operation) {
    case 'write':
      return $localize`:@@notifications-error-write:Could not complete the notification action. Try again.`;
    case 'export':
      return $localize`:@@notifications-error-export:Could not export the notification report. Try again.`;
    case 'load':
      return $localize`:@@notifications-error-load:Could not load notification data. Try again.`;
  }
}
