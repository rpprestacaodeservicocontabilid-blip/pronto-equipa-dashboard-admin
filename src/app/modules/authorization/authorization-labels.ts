import { PermissionScope } from './authorization-admin.api';

export function authorizationScopeLabel(scope: PermissionScope | 'PLATFORM' | 'TENANT'): string {
  switch (scope) {
    case 'PLATFORM': return $localize`:@@authorization-platform:Platform`;
    case 'TENANT': return $localize`:@@authorization-company:Company`;
    case 'GLOBAL': return $localize`:@@authorization-global:Global`;
  }
}

export function authorizationStatusLabel(status: string): string {
  switch (status.toUpperCase()) {
    case 'ACTIVE': return $localize`:@@authorization-status-active:Active`;
    case 'INACTIVE': return $localize`:@@authorization-status-inactive:Inactive`;
    case 'SUSPENDED': return $localize`:@@authorization-status-suspended:Suspended`;
    case 'REMOVED': return $localize`:@@authorization-status-removed:Removed`;
    case 'PENDING': return $localize`:@@authorization-status-pending:Pending`;
    case 'INVITED': return $localize`:@@authorization-status-invited:Invited`;
    default: return status;
  }
}
