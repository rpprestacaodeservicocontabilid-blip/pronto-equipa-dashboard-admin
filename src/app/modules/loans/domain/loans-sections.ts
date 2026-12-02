export const LOAN_GROUP_TITLES = {
  Loans: $localize`:@@loans-group-management:Loan management`,
  Collections: $localize`:@@loans-group-collections:Collections`,
  'Financial operations': $localize`:@@loans-group-financial-operations:Financial operations`,
  Administration: $localize`:@@loans-group-administration:Administration`,
};

interface Section {
  path: string;
  title: string;
  group: keyof typeof LOAN_GROUP_TITLES;
  grants: string[];
  requires?: string[];
  page: 'overview' | 'register' | 'collections' | 'policies' | 'audit';
  detail?: 'application' | 'loan';
}

export const LOAN_SECTIONS: Section[] = [
  { path: 'overview', title: $localize`:@@loans-overview:Overview`, group: 'Loans', page: 'overview', grants: ['reports.read', 'applications.read', 'loans.read', 'deductions.read'] },
  { path: 'applications', title: $localize`:@@loans-applications:Applications`, group: 'Loans', page: 'register', detail: 'application', grants: ['applications.read', 'applications.create'] },
  { path: 'approvals', title: $localize`:@@loans-pending-approvals:Pending approvals`, group: 'Loans', page: 'register', grants: ['applications.read'] },
  { path: 'active', title: $localize`:@@loans-active-loans:Active loans`, group: 'Loans', page: 'register', detail: 'loan', grants: ['loans.read'] },
  { path: 'advances', title: $localize`:@@loans-salary-advances:Salary advances`, group: 'Loans', page: 'register', grants: ['applications.read', 'applications.create'] },
  { path: 'repayment-plans', title: $localize`:@@loans-repayment-plans:Repayment plans`, group: 'Collections', page: 'register', detail: 'loan', grants: ['loans.read'] },
  { path: 'installments', title: $localize`:@@loans-installments:Installments`, group: 'Collections', page: 'register', detail: 'loan', grants: ['loans.read'] },
  { path: 'deductions', title: $localize`:@@loans-payroll-deductions:Payroll deductions`, group: 'Collections', page: 'collections', grants: ['deductions.read'] },
  { path: 'overdue', title: $localize`:@@loans-overdue-installments:Overdue installments`, group: 'Collections', page: 'collections', grants: ['reports.read'] },
  { path: 'disbursements', title: $localize`:@@loans-disbursements:Disbursements`, group: 'Financial operations', page: 'register', detail: 'loan', requires: ['loans.read'],
    grants: ['disbursements.read', 'disbursements.request'] },
  { path: 'repayments', title: $localize`:@@loans-repayments:Repayments`, group: 'Financial operations', page: 'register', detail: 'loan', requires: ['loans.read'],
    grants: ['repayments.read', 'repayments.register'] },
  { path: 'renegotiations', title: $localize`:@@loans-renegotiations:Renegotiations`, group: 'Financial operations', page: 'register', detail: 'loan',
    grants: ['renegotiations.request', 'renegotiations.decide'] },
  { path: 'settlements', title: $localize`:@@loans-settlements:Settlements`, group: 'Financial operations', page: 'register', detail: 'loan', grants: ['loans.read'] },
  { path: 'policies', title: $localize`:@@loans-lending-policies:Lending policies`, group: 'Administration', page: 'policies', grants: ['policies.read', 'policies.manage'] },
  { path: 'reports', title: $localize`:@@loans-reports:Reports`, group: 'Administration', page: 'collections', grants: ['reports.read'] },
  { path: 'audit', title: $localize`:@@loans-audit-history:Audit history`, group: 'Administration', page: 'audit', grants: ['audit:records:read-tenant'] },
];

export function hasGrant(permissions: string[], grant: string) {
  return permissions.includes(grant.startsWith('audit:') ? grant : 'loans.' + grant);
}

export function canOpen(section: Section, permissions: string[]) {
  if (section.path === 'renegotiations' && !hasGrant(permissions, 'loans.read')) return hasGrant(permissions, 'renegotiations.decide');
  return section.grants.some(grant => hasGrant(permissions, grant)) &&
    (!section.requires || section.requires.every(grant => hasGrant(permissions, grant)));
}
