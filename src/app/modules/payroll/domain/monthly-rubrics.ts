import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { recurringAllowanceLabels } from '../../salary-structure/domain/recurring-allowance.models';

export const monthlyRubricLabels = {
  ...recurringAllowanceLabels,
  OVERTIME: $localize`:@@payroll-overtime-rubric:Overtime`,
  VOLUNTARY_DEDUCTION: $localize`:@@payroll-voluntary-deduction-rubric:Voluntary deduction`,
} as const;

export interface MonthlyRubric {
  id: string;
  code: string;
  amount: string;
  evidence?: string;
}

export function normalizeMonthlyRubrics(rows: MonthlyRubric[], simulation = false): MonthlyRubric[] | null {
  // The separate base field occupies one line in a simulation.
  if (rows.length > (simulation ? 199 : 200) || new Set(rows.map(row => row.id)).size !== rows.length) return null;
  const normalized: MonthlyRubric[] = [];
  for (const row of rows) {
    const amount = normalizeCalculationAmount(row.amount);
    const evidence = row.evidence?.trim();
    if (amount === null || !Object.hasOwn(monthlyRubricLabels, row.code) || (!simulation && row.code === 'CHRISTMAS') ||
      (evidence?.length ?? 0) > 1000 ||
      (amount !== '0.00' && ['OVERTIME', 'OTHER_SUBJECT'].includes(row.code) && (evidence?.length ?? 0) < 10)) return null;
    normalized.push({ id: row.id, code: row.code, amount, ...(evidence ? { evidence } : {}) });
  }
  return normalized;
}
