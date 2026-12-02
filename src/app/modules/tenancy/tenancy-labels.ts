import type { CompanyStatus } from './companies.service';

export function companyRoleLabel(roleId?: number | null, name?: string | null) {
  switch (name) {
    case 'ADMIN': return $localize`:@@tenancy-role-admin:Administrator`;
    case 'TENANT_HR': return $localize`:@@tenancy-role-hr:HR technician`;
    case 'TENANT_VIEWER': return $localize`:@@tenancy-role-viewer:Read only`;
    default: return name ?? (roleId ? $localize`:@@tenancy-role-reference:Role #${roleId}:ID:` : '—');
  }
}

export function companyStatusLabel(status: CompanyStatus): string {
  return status === 'ACTIVE' ? $localize`:@@tenancy-active:Active` : $localize`:@@tenancy-suspended:Suspended`;
}

export function membershipStatusLabel(status: string): string {
  switch (status) {
    case 'ACTIVE': return $localize`:@@tenancy-member-active:Active`;
    case 'SUSPENDED': return $localize`:@@tenancy-member-suspended:Suspended`;
    case 'REMOVED': return $localize`:@@tenancy-member-removed:Removed`;
    default: return status;
  }
}
