export const LEGAL_READ = 'legal-rules:read';
export const LEGAL_AUDIT = 'audit:records:read-platform';

export const LEGAL_SECTIONS = [
  { path: 'overview', title: $localize`:@@legal-rules-overview:Overview`, group: $localize`:@@legal-rules-legal-management:Legal management`, view: 'overview' },
  { path: 'sources', title: $localize`:@@legal-rules-legislation:Legislation`, group: $localize`:@@legal-rules-legal-management:Legal management`, view: 'sources' },
  { path: 'income-tax', title: $localize`:@@legal-rules-income-tax-irt:Income tax (IRT)`, group: $localize`:@@legal-rules-tax-and-contributions:Tax and contributions`, view: 'category' },
  { path: 'social-security', title: $localize`:@@legal-rules-social-security-inss:Social security (INSS)`, group: $localize`:@@legal-rules-tax-and-contributions:Tax and contributions`, view: 'category' },
  { path: 'minimum-wage', title: $localize`:@@legal-rules-minimum-wage:Minimum wage`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'working-time', title: $localize`:@@legal-rules-working-time-and-overtime:Working time and overtime`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'night-holidays', title: $localize`:@@legal-rules-night-work-and-holidays:Night work and holidays`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'leave-allowances', title: $localize`:@@legal-rules-leave-and-allowances:Leave and allowances`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'absences', title: $localize`:@@legal-rules-absences:Absences`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'termination', title: $localize`:@@legal-rules-termination:Termination`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'deductions', title: $localize`:@@legal-rules-salary-deductions:Salary deductions`, group: $localize`:@@legal-rules-labour-rules:Labour rules`, view: 'category' },
  { path: 'rule-sets', title: $localize`:@@legal-rules-rule-sets:Rule sets`, group: $localize`:@@legal-rules-control-and-publication:Control and publication`, view: 'versions' },
  { path: 'versions', title: $localize`:@@legal-rules-versions-and-effective-dates:Versions and effective dates`, group: $localize`:@@legal-rules-control-and-publication:Control and publication`, view: 'versions' },
  { path: 'approvals', title: $localize`:@@legal-rules-approvals:Approvals`, group: $localize`:@@legal-rules-control-and-publication:Control and publication`, view: 'versions' },
  { path: 'publications', title: $localize`:@@legal-rules-publications:Publications`, group: $localize`:@@legal-rules-control-and-publication:Control and publication`, view: 'versions' },
  { path: 'impact', title: $localize`:@@legal-rules-impact-simulations:Impact simulations`, group: $localize`:@@legal-rules-analysis-and-compliance:Analysis and compliance`, view: 'analysis' },
  { path: 'comparison', title: $localize`:@@legal-rules-compare-versions:Compare versions`, group: $localize`:@@legal-rules-analysis-and-compliance:Analysis and compliance`, view: 'analysis' },
  { path: 'audit', title: $localize`:@@legal-rules-legal-audit:Legal audit`, group: $localize`:@@legal-rules-analysis-and-compliance:Analysis and compliance`, view: 'audit', permission: LEGAL_AUDIT },
  { path: 'access', title: $localize`:@@legal-rules-access-and-permissions:Access and permissions`, group: $localize`:@@legal-rules-administration:Administration`, view: 'settings' },
  { path: 'settings', title: $localize`:@@legal-rules-settings:Settings`, group: $localize`:@@legal-rules-administration:Administration`, view: 'settings' },
] as const;
export type LegalSection = typeof LEGAL_SECTIONS[number];
export type LegalCategory = Extract<LegalSection, {view: 'category'}>['path'];

export function canOpenLegalSection(section: LegalSection, grants: string[]) {
  return grants.includes(LEGAL_READ) && (!('permission' in section) || grants.includes(section.permission));
}
