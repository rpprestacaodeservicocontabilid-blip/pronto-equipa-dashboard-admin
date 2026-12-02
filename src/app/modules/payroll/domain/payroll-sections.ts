import { ExecutionScope, PayrollRun, RunStatus, RunType } from './payroll.models';

export const PAYROLL_READ = 'payroll:read';
export const SENSITIVE_RESULTS = 'payroll:results:read-sensitive';
export const PAYROLL_EXPORT = 'payroll:export';
export const REPORTS_READ = 'payroll:reports:read';
export const POLICIES_MANAGE = 'payroll:policies:manage';
export const HISTORY_READ = 'payroll:history:read';
export const PAYMENTS_READ = 'payroll:payments:read';
export const PAYMENTS_PREPARE = 'payroll:payments:prepare';
export const CORRECTIONS_CREATE = 'payroll:corrections:create';
export const RUNS_CREATE = 'payroll:runs:create';
export const PAYROLL_MODULE_NAME = $localize`:@@payroll-module-name:Payroll`;

export type PayrollTab = 'summary' | 'issues' | 'results' | 'approvals' | 'closing' | 'payments' | 'history';

export interface PayrollSection {
  path: string;
  title: string;
  group: string;
  view: 'overview' | 'years' | 'periods' | 'runs' | 'reports' | 'settings' | 'irt' | 'inss' | 'bai' | 'declaration';
  grants?: string[];
  types?: RunType[];
  scope?: ExecutionScope;
  statuses?: RunStatus[];
  create?: RunType[];
  tab?: PayrollTab;
  requiresExport?: boolean;
}

const withResults: RunStatus[] = ['PROCESSING', 'PARTIALLY_PROCESSED', 'FAILED', 'READY_FOR_REVIEW', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CLOSED'];
export const PAYROLL_SECTIONS: PayrollSection[] = [
  { path: 'overview', title: $localize`:@@payroll-overview:Overview`, group: $localize`:@@payroll-group-planning:Planning`, view: 'overview' },
  { path: 'years', title: $localize`:@@payroll-years:Payroll years`, group: $localize`:@@payroll-group-planning:Planning`, view: 'years' },
  { path: 'periods', title: $localize`:@@payroll-periods:Payroll periods`, group: $localize`:@@payroll-group-planning:Planning`, view: 'periods' },
  { path: 'pre-processing', title: $localize`:@@payroll-pre-processing:Pre-processing`, group: $localize`:@@payroll-group-planning:Planning`, view: 'runs',
    statuses: ['DRAFT', 'VALIDATING', 'VALIDATION_FAILED'] },
  { path: 'monthly', title: $localize`:@@payroll-monthly-processing:Monthly processing`, group: $localize`:@@payroll-group-processing:Processing`, view: 'runs',
    types: ['REGULAR'], scope: 'COLLECTIVE', create: ['REGULAR'] },
  { path: 'individual', title: $localize`:@@payroll-individual-processing:Individual processing`, group: $localize`:@@payroll-group-processing:Processing`, view: 'runs',
    scope: 'INDIVIDUAL', create: ['REGULAR', 'OFF_CYCLE', 'TERMINATION', 'SIMULATION'] },
  { path: 'batches', title: $localize`:@@payroll-batch-processing:Batch processing`, group: $localize`:@@payroll-group-processing:Processing`, view: 'runs',
    scope: 'COLLECTIVE', create: ['REGULAR', 'OFF_CYCLE', 'TERMINATION', 'SIMULATION'] },
  { path: 'off-cycle', title: $localize`:@@payroll-off-cycle-processing:Off-cycle processing`, group: $localize`:@@payroll-group-processing:Processing`, view: 'runs',
    types: ['OFF_CYCLE'], create: ['OFF_CYCLE'] },
  { path: 'supplements', title: $localize`:@@payroll-supplementary-runs:Supplementary runs`, group: $localize`:@@payroll-group-adjustments:Adjustments`, view: 'runs',
    types: ['SUPPLEMENTARY'], create: ['SUPPLEMENTARY'] },
  { path: 'retroactive', title: $localize`:@@payroll-retroactive-runs:Retroactive runs`, group: $localize`:@@payroll-group-adjustments:Adjustments`, view: 'runs',
    types: ['RETROACTIVE'], create: ['RETROACTIVE'] },
  { path: 'corrections', title: $localize`:@@payroll-corrections:Corrections`, group: $localize`:@@payroll-group-adjustments:Adjustments`, view: 'runs',
    types: ['CORRECTION'], create: ['CORRECTION'] },
  { path: 'worksheets', title: $localize`:@@payroll-worksheets:Payroll worksheets`, group: $localize`:@@payroll-group-review:Review`, view: 'runs',
    statuses: withResults, grants: [SENSITIVE_RESULTS], tab: 'results' },
  { path: 'issues', title: $localize`:@@payroll-issues-exceptions:Issues and exceptions`, group: $localize`:@@payroll-group-review:Review`, view: 'runs',
    statuses: ['VALIDATION_FAILED', 'PARTIALLY_PROCESSED', 'FAILED'], tab: 'issues' },
  { path: 'approvals', title: $localize`:@@payroll-approvals:Approvals`, group: $localize`:@@payroll-group-review:Review`, view: 'runs',
    statuses: ['READY_FOR_REVIEW', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CLOSED'], tab: 'approvals' },
  { path: 'closing', title: $localize`:@@payroll-closing:Payroll closing`, group: $localize`:@@payroll-group-review:Review`, view: 'runs',
    statuses: ['APPROVED', 'CLOSED'], tab: 'closing' },
  { path: 'payments', title: $localize`:@@payroll-payment-preparation:Payment preparation`, group: $localize`:@@payroll-group-review:Review`, view: 'runs',
    statuses: ['CLOSED'], grants: [PAYMENTS_READ, PAYMENTS_PREPARE], tab: 'payments' },
  { path: 'history', title: $localize`:@@payroll-history:Payroll history`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'runs', grants: [HISTORY_READ], tab: 'history' },
  { path: 'reports', title: $localize`:@@payroll-reports:Reports`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'reports', grants: [REPORTS_READ] },
  { path: 'irt', title: $localize`:@@payroll-irt-title:IRT export`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'irt', requiresExport: true },
  { path: 'inss', title: $localize`:@@payroll-inss-title:INSS export`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'inss', requiresExport: true },
  { path: 'bai', title: $localize`:@@payroll-bai-title:BAI export`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'bai', requiresExport: true },
  { path: 'employment-declaration', title: $localize`:@@payroll-employment-declaration-title:Employment declaration`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'declaration', requiresExport: true },
  { path: 'settings', title: $localize`:@@payroll-settings:Settings`, group: $localize`:@@payroll-group-oversight:Oversight`, view: 'settings', grants: [POLICIES_MANAGE] },
];

export function canOpenPayrollSection(section: PayrollSection, permissions: string[]) {
  if (section.view !== 'settings' && !permissions.includes(PAYROLL_READ)) return false;
  if (section.requiresExport && ![PAYROLL_EXPORT, SENSITIVE_RESULTS].every(grant => permissions.includes(grant))) return false;
  return !section.grants || section.grants.some(grant => permissions.includes(grant));
}

export function matchesPayrollSection(section: PayrollSection, run: PayrollRun) {
  return (!section.types || section.types.includes(run.runType)) &&
    (!section.scope || section.scope === run.executionScope) &&
    (!section.statuses || section.statuses.includes(run.status));
}

export function canCreatePayrollRun(type: RunType, grants: string[]) {
  return grants.includes(type === 'CORRECTION' || type === 'SUPPLEMENTARY' ? CORRECTIONS_CREATE : RUNS_CREATE);
}
