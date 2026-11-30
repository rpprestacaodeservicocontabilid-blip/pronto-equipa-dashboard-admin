import type { Identity } from './identity-admin.api';

export function identityStatusLabel(row: Pick<Identity, 'status' | 'disabledAt'>): string {
  if (row.disabledAt) return $localize`:@@identity-disabled-by-administrator:Disabled by administrator`;
  switch (row.status) {
    case 'ACTIVE': return $localize`:@@identity-active:Active`;
    case 'INACTIVE': return $localize`:@@identity-inactive:Inactive`;
    case 'PENDING': return $localize`:@@identity-pending:Pending`;
    case 'SUSPENDED': return $localize`:@@identity-suspended:Suspended`;
    case 'BLOCKED': return $localize`:@@identity-blocked:Blocked`;
    case 'DELETED': return $localize`:@@identity-deleted:Deleted`;
    default: return $localize`:@@identity-unknown-status:Unknown status`;
  }
}
