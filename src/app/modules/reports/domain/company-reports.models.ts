import { SalaryReportTotals } from './salary-report.models';
import { reportFieldName } from './company-report-display';

export type Domain = 'hr' | 'contracts' | 'attendance' | 'leave' | 'payroll' | 'tax' | 'payments' | 'loans' | 'payslips';
export interface ReportFilters {
  from?: string; to?: string; employeeId?: string; departmentId?: number; status?: string; limit?: number; days?: number;
}
export type FilterKey = Exclude<keyof ReportFilters, 'limit'>;
export interface CompanyReport {
  code: string; name: string; source: string; description: string; domain: Domain;
  workspaceFilters?: FilterKey[];
}
export interface ReportConfiguration extends CompanyReport { fields: string[] }
export type DataRow = Record<string, unknown>;
export interface RunSummary { id: string; code: string; status: string; rowCount: number; generatedAt: string }
export interface CompanyReportResult extends RunSummary { data: DataRow[]; definitionVersion?: number; filters?: ReportFilters }
export interface ReportFile { id: string; code?: string; filename: string; rowCount: number; status: string; expiresAt: string }
export interface CustomReport { id: string; code: string; name: string; status: string; fields: string[]; version: number; filters: ReportFilters }
export interface CustomPreview { code: string; version: number; rowCount: number; data: DataRow[] }
export interface ReportTotals {
  grossAmount: string; netAmount: string; employerCostsAmount: string; personnelCost: string;
  currency: string; closedResults: number;
}
export interface CompanyIndicators {
  asOf: string;
  workforce: { active: number; total: number; departmentsWithTeam?: number; withoutDepartment?: number };
  attendance?: {
    month: string; from: string; to: string; absenceRecords: number; workersOnVacation: number;
    absencesByStatus: Record<string, number>; vacationRequestsByStatus: Record<string, number>;
  } | null;
  workspacePayroll?: {
    month: string | null; closedRuns: number; pendingRuns: number; pendingByStatus: Record<string, number>;
    closed: (SalaryReportTotals & { closingBalance?: string }) | null;
  } | null;
  payrollByCurrency: ReportTotals[];
}
export const domainLabels: Record<Domain, string> = {
  hr: $localize`:@@reports-domain-hr:Human resources`, contracts: $localize`:@@reports-domain-contracts:Contracts`,
  attendance: $localize`:@@reports-domain-attendance:Attendance`, leave: $localize`:@@reports-domain-leave:Leave and absences`,
  payroll: $localize`:@@reports-domain-payroll:Payroll`, tax: $localize`:@@reports-domain-tax:IRT and INSS`,
  payments: $localize`:@@reports-domain-payments:Payments`, loans: $localize`:@@reports-domain-loans:Loans`, payslips: $localize`:@@reports-domain-payslips:Payslips`,
};

export function fieldLabel(key: string) {
  const labels: Record<string, string> = { id: 'ID', employeeId: $localize`:@@reports-worker-id:Worker ID`, runId: $localize`:@@reports-payroll-run-id:Payroll run ID`, irt: 'IRT',
    employeeInss: $localize`:@@reports-worker-inss:Worker INSS`, employerInss: $localize`:@@reports-employer-inss:Employer INSS`, legalRuleSetVersion: $localize`:@@reports-legal-rule-version:Legal rule version` };
  return labels[key] ?? reportFieldName(key, key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'));
}
