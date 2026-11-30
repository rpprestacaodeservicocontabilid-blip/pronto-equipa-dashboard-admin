export const SALARY_MODULE_NAME = $localize`:@@salary-structure-module-name:Salary structure`;
export const GROUPS = [
  $localize`:@@salary-structure-group-structure:Salary structure`,
  $localize`:@@salary-structure-group-employee-pay:Employee pay`,
  $localize`:@@salary-structure-group-control:Control`,
] as const;
export interface Section { path: string; title: string; group: typeof GROUPS[number]; grants: string[]; detail?: boolean }
const read = ['read'];
export const SECTIONS: Section[] = [
  { path: 'overview', title: $localize`:@@salary-structure-overview:Overview`, group: GROUPS[0], grants: ['read', 'assignments:read', 'revisions:read'] },
  { path: 'components', title: $localize`:@@salary-structure-components:Salary components`, group: GROUPS[0], grants: [...read, 'components:create'], detail: true },
  { path: 'tables', title: $localize`:@@salary-structure-tables:Salary tables`, group: GROUPS[0], grants: [...read, 'tables:manage'], detail: true },
  { path: 'grades', title: $localize`:@@salary-structure-grades:Grades and steps`, group: GROUPS[0], grants: read, detail: true },
  { path: 'structures', title: $localize`:@@salary-structure-structures:Pay structures`, group: GROUPS[0], grants: [...read, 'structures:create'], detail: true },
  { path: 'allowances', title: $localize`:@@salary-structure-allowances:Allowances and benefits`, group: GROUPS[0], grants: [...read, 'components:create'], detail: true },
  { path: 'assignments', title: $localize`:@@salary-structure-assignments:Salary assignments`, group: GROUPS[1], grants: ['assignments:read', 'assignments:manage'], detail: true },
  { path: 'revisions', title: $localize`:@@salary-structure-revisions:Salary revisions`, group: GROUPS[1], grants: ['revisions:read', 'revisions:create'], detail: true },
  { path: 'revision-batches', title: $localize`:@@salary-structure-bulk-revisions:Bulk revisions`, group: GROUPS[1], grants: ['revisions:batch'], detail: true },
  { path: 'history', title: $localize`:@@salary-structure-history:Salary history`, group: GROUPS[1], grants: ['history:read', 'assignments:read'] },
  { path: 'simulations', title: $localize`:@@salary-structure-simulations:Simulations`, group: GROUPS[1], grants: ['simulations:run'] },
  { path: 'policies', title: $localize`:@@salary-structure-policies:Salary policies`, group: GROUPS[2], grants: [...read, 'policies:manage'] },
  { path: 'reports', title: $localize`:@@salary-structure-reports:Reports`, group: GROUPS[2], grants: ['reports:read'] },
  { path: 'settings', title: $localize`:@@salary-structure-settings:Settings`, group: GROUPS[2], grants: [...read, 'policies:manage'] },
  { path: 'audit', title: $localize`:@@salary-structure-audit:Audit`, group: GROUPS[2], grants: ['audit:records:read-tenant'] },
];
export function can(permissions: string[], grant: string) {
  return permissions.includes(grant.startsWith('audit:') ? grant : 'salary-structure:' + grant);
}
