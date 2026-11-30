import type { CompanyStatus } from './companies.service';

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
