export const permissions = {
  read: 'read', create: 'scenarios:create', update: 'scenarios:update', duplicate: 'scenarios:duplicate',
  archive: 'scenarios:archive', execute: 'runs:execute', runs: 'runs:read', retry: 'runs:retry',
  cancel: 'runs:cancel', individual: 'individual:execute', bulk: 'bulk:execute', sensitive: 'salary:read-sensitive',
  compare: 'comparisons:create', projections: 'projections:read', history: 'history:read',
  propose: 'proposals:create', proposals: 'proposals:read', approve: 'proposals:approve', reject: 'proposals:reject',
  export: 'exports:create', download: 'exports:download',
} as const;

export const scenarioTypes = {
  INDIVIDUAL_PAYROLL: $localize`:@@simulations-type-individual-payroll:Individual payroll`, BULK_PAYROLL: $localize`:@@simulations-type-collective-payroll:Collective payroll`,
  SALARY_INCREASE: $localize`:@@simulations-type-salary-changes:Salary changes`, CONTRACT_CHANGE: $localize`:@@simulations-type-contract-adjustments:Contract adjustments`,
  NEW_HIRE: $localize`:@@simulations-type-new-hire:New hire`, PROMOTION: $localize`:@@simulations-type-promotion:Promotion`, ALLOWANCES: $localize`:@@simulations-type-allowances-benefits:Allowances and benefits`,
  OVERTIME: $localize`:@@simulations-type-overtime:Overtime`, ABSENCE: $localize`:@@simulations-type-absence:Absence`, LOAN_DEDUCTIONS: $localize`:@@simulations-type-loans-deductions:Loans and deductions`,
  EMPLOYER_COST: $localize`:@@simulations-type-personnel-costs:Personnel costs`, BUDGET_FORECAST: $localize`:@@simulations-type-payroll-budget:Payroll budget`,
  LEGAL_RULE_CHANGE: $localize`:@@simulations-type-legal-rule-changes:Legal rule changes`, RETROACTIVE_IMPACT: $localize`:@@simulations-type-retroactive-impact:Retroactive impact`, CUSTOM: $localize`:@@simulations-type-custom:Custom`,
} as const;

export type ScenarioType = keyof typeof scenarioTypes;
export const creatableTypes = (Object.keys(scenarioTypes) as ScenarioType[])
  .filter(type => type !== 'NEW_HIRE' && type !== 'LEGAL_RULE_CHANGE');

export interface SimulationSection {
  path: string;
  title: string;
  group: string;
  view: 'scenarios' | 'runs' | 'projections' | 'compare' | 'proposals' | 'exports';
  grants: string[];
  type?: ScenarioType;
}

export function canSimulate(grants: readonly string[], ...required: string[]) {
  return required.every(permission => grants.includes('simulations:' + permission));
}

const p = permissions;
const sensitive = (grant: string) => [grant, p.sensitive];
const scenario = (path: string, title: string, group: string, type?: ScenarioType): SimulationSection =>
  ({ path, title, group, type, view: 'scenarios', grants: sensitive(p.read) });

export const simulationSections: SimulationSection[] = [
  { path: 'overview', title: $localize`:@@simulations-overview-and-runs:Overview and runs`, group: $localize`:@@simulations-monitoring:Monitoring`, view: 'runs', grants: sensitive(p.runs) },
  scenario('individual', scenarioTypes.INDIVIDUAL_PAYROLL, $localize`:@@simulations-scenarios:Scenarios`, 'INDIVIDUAL_PAYROLL'),
  scenario('collective', scenarioTypes.BULK_PAYROLL, $localize`:@@simulations-scenarios:Scenarios`, 'BULK_PAYROLL'),
  scenario('salary', scenarioTypes.SALARY_INCREASE, $localize`:@@simulations-scenarios:Scenarios`, 'SALARY_INCREASE'),
  scenario('contracts', scenarioTypes.CONTRACT_CHANGE, $localize`:@@simulations-scenarios:Scenarios`, 'CONTRACT_CHANGE'),
  scenario('promotions', scenarioTypes.PROMOTION, $localize`:@@simulations-scenarios:Scenarios`, 'PROMOTION'),
  scenario('benefits', scenarioTypes.ALLOWANCES, $localize`:@@simulations-scenarios:Scenarios`, 'ALLOWANCES'),
  scenario('overtime', scenarioTypes.OVERTIME, $localize`:@@simulations-scenarios:Scenarios`, 'OVERTIME'),
  scenario('absences', scenarioTypes.ABSENCE, $localize`:@@simulations-scenarios:Scenarios`, 'ABSENCE'),
  scenario('deductions', scenarioTypes.LOAN_DEDUCTIONS, $localize`:@@simulations-scenarios:Scenarios`, 'LOAN_DEDUCTIONS'),
  scenario('personnel-cost', scenarioTypes.EMPLOYER_COST, $localize`:@@simulations-planning:Planning`, 'EMPLOYER_COST'),
  scenario('payroll-budget', scenarioTypes.BUDGET_FORECAST, $localize`:@@simulations-planning:Planning`, 'BUDGET_FORECAST'),
  { path: 'projections', title: $localize`:@@simulations-cost-projections:Cost projections`, group: $localize`:@@simulations-planning:Planning`, view: 'projections', grants: [...sensitive(p.projections), p.runs] },
  { path: 'comparisons', title: $localize`:@@simulations-comparisons:Comparisons`, group: $localize`:@@simulations-analysis:Analysis`, view: 'compare', grants: [...sensitive(p.compare), p.runs] },
  scenario('saved', $localize`:@@simulations-saved-scenarios-and-versions:Saved scenarios and versions`, $localize`:@@simulations-history:History`),
  { path: 'approvals', title: $localize`:@@simulations-proposals-and-approvals:Proposals and approvals`, group: $localize`:@@simulations-review:Review`, view: 'proposals', grants: sensitive(p.proposals) },
  { path: 'exports', title: $localize`:@@simulations-export-history:Export history`, group: $localize`:@@simulations-reports:Reports`, view: 'exports', grants: sensitive(p.download) },
];
