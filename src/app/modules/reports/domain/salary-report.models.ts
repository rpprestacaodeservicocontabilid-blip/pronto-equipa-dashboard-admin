export type SalaryReportSelection = 'CLOSED' | 'CALCULATED_APPROVED_CLOSED';
export type SalaryReportQuery = { selection: SalaryReportSelection } & ({ year: string } | { from: string; to: string });

export interface CenterTotals {
  workers: number;
  grossAmount: string;
  employerInss: string;
  personnelCost: string;
}

export interface SalaryReportTotals extends CenterTotals {
  resultCount: number;
  runs: number;
  deductionsAmount: string;
  netAmount: string;
  employeeInss: string;
  irt: string;
  payable: string;
  paid: string;
  balance: string;
  currency: string;
}

interface Summary {
  company: { id: number; name: string };
  period: { from: string; to: string };
  selection: SalaryReportSelection;
  unit: string;
}
export type SalaryReport = Summary & ({
  kind: 'ANNUAL';
  periods: Array<SalaryReportTotals & { month: string }>;
  totals: SalaryReportTotals;
  rubrics: { month: string; type: string; code: string; amount: string }[];
} | {
  kind: 'COST_CENTERS';
  centers: Array<CenterTotals & { centerId: string | null; name: string }>;
  totals: CenterTotals;
});
