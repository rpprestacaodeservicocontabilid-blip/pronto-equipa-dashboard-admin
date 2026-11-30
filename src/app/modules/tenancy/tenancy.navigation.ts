import type { CompanyStatus } from './companies.service';

export const TENANCY_TITLE = $localize`:@@tenancy-companies:Companies`;

export const TENANCY_SECTIONS: readonly {
  path: string;
  title: string;
  group: string;
  status?: CompanyStatus;
}[] = [
  { path: 'overview', title: $localize`:@@tenancy-overview:Overview`, group: $localize`:@@tenancy-monitoring:Monitoring` },
  { path: '', title: $localize`:@@tenancy-all-companies:All companies`, group: $localize`:@@tenancy-directory:Company directory` },
  { path: 'active', title: $localize`:@@tenancy-active-companies:Active companies`, group: $localize`:@@tenancy-directory:Company directory`, status: 'ACTIVE' },
  { path: 'suspended', title: $localize`:@@tenancy-suspended-companies:Suspended companies`, group: $localize`:@@tenancy-lifecycle:Lifecycle`, status: 'SUSPENDED' },
];
