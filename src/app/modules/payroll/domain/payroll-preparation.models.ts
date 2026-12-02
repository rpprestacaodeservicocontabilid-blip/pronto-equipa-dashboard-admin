export interface PayrollPreparationEntry {
  employeeId: string;
  fingerprint: string;
  base: string | null;
  salaryHistory: { baseSalary?: string; sourceReference?: string };
  suggestedMonths: number;
  issues: string[];
  rubrics: { code: string; amount: string; currency?: string }[];
  monthlyRubrics: { id: string; code: string; amount: string; evidence?: string }[];
  christmas: { id: string; amount: string; confirmedMonths: number; percentage: 50 | 100 } | null;
}

export interface PayrollPreparation {
  id: string;
  version: number;
  status: string;
  year: number;
  month?: number;
  sequence?: number;
  executionScope?: 'INDIVIDUAL' | 'COLLECTIVE';
  entries: PayrollPreparationEntry[];
}

export interface ChristmasConfirmation {
  employeeId: string;
  fingerprint: string;
  confirmedMonths: number;
  confirmEffectiveService: true;
}
