import { Domain, domainLabels } from './company-reports.models';

export interface CompanyReportSection {
  path: string; title: string; group: string; grants: string[];
  view: 'dashboard' | 'catalog' | 'history' | 'exports' | 'custom' | 'annual' | 'centers';
  domain?: Domain;
}

const catalogue = 'reports:catalog:read';
export const companyReportSections: CompanyReportSection[] = [
  { path: 'overview', title: $localize`:@@reports-company-indicators:Company indicators`, group: $localize`:@@reports-group-reporting:Reporting`, view: 'dashboard',
    grants: ['reports:dashboard:read', 'reports:kpis:read'] },
  { path: 'annual-payroll', title: 'Visão salarial anual', group: $localize`:@@reports-group-reporting:Reporting`, view: 'annual',
    grants: ['reports:payroll:read', 'reports:salary:read-sensitive'] },
  { path: 'cost-centers', title: 'Custos por centro', group: $localize`:@@reports-group-reporting:Reporting`, view: 'centers',
    grants: ['reports:payroll:read', 'reports:salary:read-sensitive'] },
  { path: 'catalog', title: $localize`:@@reports-catalogue:Report catalogue`, group: $localize`:@@reports-group-reporting:Reporting`, view: 'catalog', grants: [catalogue] },
  ...(Object.keys(domainLabels) as Domain[]).map((domain): CompanyReportSection => ({
    path: domain, title: domainLabels[domain], group: $localize`:@@reports-group-domains:Report domains`, view: 'catalog', domain,
    grants: [catalogue, 'reports:' + domain + ':read', ...(['payroll', 'tax'].includes(domain) ? ['reports:salary:read-sensitive'] : [])],
  })),
  { path: 'history', title: $localize`:@@reports-execution-history:Execution history`, group: $localize`:@@reports-group-saved:Saved reports`, view: 'history', grants: ['reports:executions:read'] },
  { path: 'custom', title: $localize`:@@company-reports-custom-reports:Custom reports`, group: $localize`:@@reports-group-saved:Saved reports`, view: 'custom', grants: [catalogue] },
  { path: 'exports', title: $localize`:@@reports-export-history:Export history`, group: $localize`:@@reports-group-saved:Saved reports`, view: 'exports', grants: ['reports:exports:download'] },
];

export function hasReportGrants(permissions: readonly string[], ...grants: string[]) {
  return grants.every(grant => permissions.includes(grant));
}
