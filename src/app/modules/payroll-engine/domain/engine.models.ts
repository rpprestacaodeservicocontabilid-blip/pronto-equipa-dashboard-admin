import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';

export const ROUNDING_MODES = [
  { id: 'HALF_UP', label: $localize`:@@payroll-engine-nearest-cent-ties-away-from-zero:Nearest cent, ties away from zero` },
  { id: 'HALF_EVEN', label: $localize`:@@payroll-engine-nearest-cent-ties-to-even:Nearest cent, ties to even` },
  { id: 'DOWN', label: $localize`:@@payroll-engine-toward-zero:Toward zero` },
  { id: 'UP', label: $localize`:@@payroll-engine-away-from-zero:Away from zero` },
] as const;

export type RoundingMode = typeof ROUNDING_MODES[number]['id'];

export interface EngineScenario {
  month: string;
  baseSalary: string;
  allowance: string;
  annualAllowance: string;
  deduction: string;
  deductionAuthorized: boolean;
  rounding: RoundingMode;
}

export interface EngineLine {
  code: string;
  type: 'EARNING' | 'DEDUCTION' | 'EMPLOYER_COST';
  amount: string;
  sourceReference: string;
  requestedAmount?: string;
  remainingAmount?: string;
  formula?: string;
}

export interface EngineIssue {
  severity: 'WARNING' | 'BLOCKING';
  code: string;
  message: string;
  sourceReference?: string;
}

export interface EngineStep {
  code: string;
  description: string;
  amount?: string;
  formula?: string;
}

export interface EngineTrace {
  calculationTraceId?: string;
  engineVersion?: string;
  legalRuleSetId?: string;
  legalRuleSetVersion?: string;
  legalSourceReference?: string;
  inputHash?: string;
  calculationInputHash?: string;
  resultHash?: string;
  roundingPolicy?: { mode: RoundingMode; scale: number };
  steps?: EngineStep[];
}

export interface EngineEvidence {
  currency: string;
  employeeId?: string;
  inputSnapshotId?: string;
  lines: EngineLine[];
  issues?: EngineIssue[];
  trace: EngineTrace;
}

export interface EngineSimulation extends EngineEvidence {
  grossAmount: string;
  taxableAmount: string;
  contributionBase: string;
  totalDeductions: string;
  netAmount: string;
  employerCostsAmount: string;
  totalEmployerCost: string;
}

export const SAMPLE_SCENARIO: Readonly<EngineScenario> = {
  month: '2026-11',
  baseSalary: '100000.00',
  allowance: '7500.00',
  annualAllowance: '30000.00',
  deduction: '5000.00',
  deductionAuthorized: true,
  rounding: 'HALF_EVEN',
};

export function normalizeScenario(value: EngineScenario): EngineScenario | null {
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(value.month)) return null;
  const baseSalary = normalizeCalculationAmount(value.baseSalary);
  const allowance = normalizeCalculationAmount(value.allowance);
  const annualAllowance = normalizeCalculationAmount(value.annualAllowance);
  const deduction = normalizeCalculationAmount(value.deduction);
  if (baseSalary === null || allowance === null || annualAllowance === null || deduction === null) return null;
  return { ...value, baseSalary, allowance, annualAllowance, deduction };
}
