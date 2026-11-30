import { ReportCode } from './platform-reports.models';

export interface ReportSection {
  path: string; title: string; group: string;
  view: 'overview' | 'catalog' | 'analysis' | 'executions' | 'exports' | 'templates' | 'schedules' | 'audit' | 'policy';
  code?: ReportCode;
}

export const REPORT_SECTIONS: ReportSection[] = [
  { path: 'overview', title: $localize`:@@reports-overview:Overview`, group: $localize`:@@reports-group-reporting:Reporting`, view: 'overview' },
  { path: 'catalog', title: $localize`:@@reports-catalogue:Report catalogue`, group: $localize`:@@reports-group-reporting:Reporting`, view: 'catalog' },
  { path: 'analysis', title: $localize`:@@reports-analysis:Analysis and trends`, group: $localize`:@@reports-group-reporting:Reporting`, view: 'analysis' },
  { path: 'activity', title: $localize`:@@reports-activity:Report activity`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'REPORT_ACTIVITY' },
  { path: 'domain-usage', title: $localize`:@@reports-domain-usage:Usage by domain`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'DOMAIN_USAGE' },
  { path: 'payroll', title: $localize`:@@reports-payroll-operations:Payroll operations`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'PAYROLL_ACTIVITY' },
  { path: 'payments', title: $localize`:@@reports-payment-operations:Payment operations`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'PAYMENT_ACTIVITY' },
  { path: 'simulations', title: $localize`:@@reports-simulation-operations:Simulation operations`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'SIMULATION_ACTIVITY' },
  { path: 'payslips', title: $localize`:@@reports-payslip-operations:Payslip operations`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'PAYSLIP_ACTIVITY' },
  { path: 'onboarding', title: $localize`:@@reports-onboarding:Company onboarding`, group: $localize`:@@reports-group-operational:Operational reports`, view: 'analysis', code: 'ONBOARDING_ACTIVITY' },
  { path: 'executions', title: $localize`:@@reports-execution-history:Execution history`, group: $localize`:@@reports-group-workspace:Workspace`, view: 'executions' },
  { path: 'templates', title: $localize`:@@reports-saved-templates:Saved templates`, group: $localize`:@@reports-group-workspace:Workspace`, view: 'templates' },
  { path: 'schedules', title: $localize`:@@reports-scheduled-reports:Scheduled reports`, group: $localize`:@@reports-group-workspace:Workspace`, view: 'schedules' },
  { path: 'exports', title: $localize`:@@reports-exports:Exports`, group: $localize`:@@reports-group-workspace:Workspace`, view: 'exports' },
  { path: 'audit', title: $localize`:@@reports-audit-trail:Audit trail`, group: $localize`:@@reports-group-governance:Governance`, view: 'audit' },
  { path: 'settings', title: $localize`:@@reports-policies:Report policies`, group: $localize`:@@reports-group-governance:Governance`, view: 'policy' },
];
