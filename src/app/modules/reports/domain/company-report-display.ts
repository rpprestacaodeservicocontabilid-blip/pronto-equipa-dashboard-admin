import type { CompanyReport } from './company-reports.models';
import { label } from './platform-reports.models';

const reportNames: Record<string, () => string> = {
  "RPT-HR-001": () => $localize`:@@company-reports-report-rpt-hr-001:Worker directory`,
  "RPT-HR-003": () => $localize`:@@company-reports-report-rpt-hr-003:New hires`,
  "RPT-HR-004": () => $localize`:@@company-reports-report-rpt-hr-004:Departures`,
  "RPT-CTR-001": () => $localize`:@@company-reports-report-rpt-ctr-001:Active contracts`,
  "RPT-CTR-005": () => $localize`:@@company-reports-report-rpt-ctr-005:Contract history`,
  "RPT-ATT-001": () => $localize`:@@company-reports-report-rpt-att-001:Attendance records`,
  "RPT-LEV-001": () => $localize`:@@company-reports-report-rpt-lev-001:Leave and time off`,
  "RPT-LEV-002": () => $localize`:@@company-reports-report-rpt-lev-002:Approved leave`,
  "RPT-PAY-002": () => $localize`:@@company-reports-report-rpt-pay-002:Payroll by worker`,
  "RPT-TAX-001": () => $localize`:@@company-reports-report-rpt-tax-001:IRT statement`,
  "RPT-TAX-003": () => $localize`:@@company-reports-report-rpt-tax-003:INSS statement`,
  "RPT-PMT-006": () => $localize`:@@company-reports-report-rpt-pmt-006:Payments by period`,
  "RPT-LON-005": () => $localize`:@@company-reports-report-rpt-lon-005:Loans by worker`,
  "RPT-PSL-005": () => $localize`:@@company-reports-report-rpt-psl-005:Payslips by period`,
};

const fieldNames: Record<string, () => string> = {
  "employeeNumber": () => $localize`:@@company-reports-field-employee-number:Worker number`,
  "firstName": () => $localize`:@@company-reports-field-first-name:First name`,
  "lastName": () => $localize`:@@company-reports-field-last-name:Last name`,
  "admissionDate": () => $localize`:@@company-reports-field-admission-date:Hire date`,
  "terminationDate": () => $localize`:@@company-reports-field-termination-date:Termination date`,
  "departmentId": () => $localize`:@@company-reports-field-department-id:Department ID`,
  "jobTitle": () => $localize`:@@company-reports-field-job-title:Job title`,
  "jobCategory": () => $localize`:@@company-reports-field-job-category:Job category`,
  "status": () => $localize`:@@company-reports-field-status:Status`,
  "contractNumber": () => $localize`:@@company-reports-field-contract-number:Contract number`,
  "typeCode": () => $localize`:@@company-reports-field-type-code:Type code`,
  "startDate": () => $localize`:@@company-reports-field-start-date:Start date`,
  "endDate": () => $localize`:@@company-reports-field-end-date:End date`,
  "currency": () => $localize`:@@company-reports-field-currency:Currency`,
  "punchType": () => $localize`:@@company-reports-field-punch-type:Punch type`,
  "occurredAt": () => $localize`:@@company-reports-field-occurred-at:Recorded at`,
  "workDate": () => $localize`:@@company-reports-field-work-date:Work date`,
  "source": () => $localize`:@@company-reports-field-source:Source`,
  "leaveType": () => $localize`:@@company-reports-field-leave-type:Leave type`,
  "requestedDays": () => $localize`:@@company-reports-field-requested-days:Requested days`,
  "submittedAt": () => $localize`:@@company-reports-field-submitted-at:Submitted at`,
  "decidedAt": () => $localize`:@@company-reports-field-decided-at:Decided at`,
  "grossAmount": () => $localize`:@@company-reports-field-gross-amount:Gross pay`,
  "deductionsAmount": () => $localize`:@@company-reports-field-deductions-amount:Deductions`,
  "netAmount": () => $localize`:@@company-reports-field-net-amount:Net pay`,
  "employerCostsAmount": () => $localize`:@@company-reports-field-employer-costs-amount:Employer costs`,
  "amount": () => $localize`:@@company-reports-field-amount:Amount`,
  "paymentType": () => $localize`:@@company-reports-field-payment-type:Payment type`,
  "method": () => $localize`:@@company-reports-field-method:Method`,
  "createdAt": () => $localize`:@@company-reports-field-created-at:Created at`,
  "updatedAt": () => $localize`:@@company-reports-field-updated-at:Updated at`,
  "loanNumber": () => $localize`:@@company-reports-field-loan-number:Loan number`,
  "principalAmount": () => $localize`:@@company-reports-field-principal-amount:Principal amount`,
  "disbursedAt": () => $localize`:@@company-reports-field-disbursed-at:Disbursed at`,
  "companyId": () => $localize`:@@company-reports-field-company-id:Company ID`,
  "ownerUserId": () => $localize`:@@company-reports-field-owner-user-id:Owner user ID`,
  "key": () => $localize`:@@company-reports-field-key:Reference`,
  "recordType": () => $localize`:@@company-reports-field-record-type:Record type`,
  "number": () => $localize`:@@company-reports-field-number:Number`,
  "type": () => $localize`:@@company-reports-field-type:Type`,
  "issuedAt": () => $localize`:@@company-reports-field-issued-at:Issued at`,
  "totalDeductions": () => $localize`:@@company-reports-field-total-deductions:Total deductions`,
};

const valueNames: Record<string, () => string> = {
  ARCHIVED: () => $localize`:@@company-reports-value-archived:Archived`,
  SUPERSEDED: () => $localize`:@@company-reports-value-superseded:Superseded`,
  GENERATED: () => $localize`:@@company-reports-value-generated:Generated`,
  GENERATION_FAILED: () => $localize`:@@company-reports-value-generation-failed:Generation failed`,
  VALIDATED: () => $localize`:@@company-reports-value-validated:Validated`,
  EXPIRED: () => $localize`:@@company-reports-value-expired:Expired`,
  PUBLISHED: () => $localize`:@@company-reports-value-published:Published`,
  FAILED: () => $localize`:@@company-reports-value-failed:Failed`,
  COMPLETED: () => $localize`:@@company-reports-value-completed:Completed`,
  DRAFT: () => $localize`:@@company-reports-value-draft:Draft`,
  REGULAR: () => $localize`:@@company-reports-value-regular:Monthly`,
  DUPLICATE_COPY: () => $localize`:@@company-reports-value-duplicate-copy:Duplicate copy`,
  ANNUAL: () => $localize`:@@company-reports-value-annual:Annual leave`,
  SICK: () => $localize`:@@company-reports-value-sick:Sick leave`,
  SPECIAL: () => $localize`:@@company-reports-value-special:Special leave`,
  UNPAID: () => $localize`:@@company-reports-value-unpaid:Unpaid leave`,
  OTHER: () => $localize`:@@company-reports-value-other:Other`,
  BULK_FILE: () => $localize`:@@company-reports-value-bulk-file:Bulk file`,
  "IN": () => $localize`:@@company-reports-value-in:Clock-in`,
  "OUT": () => $localize`:@@company-reports-value-out:Clock-out`,
  "BREAK_START": () => $localize`:@@company-reports-value-break-start:Break start`,
  "BREAK_END": () => $localize`:@@company-reports-value-break-end:Break end`,
  "ACTIVE": () => $localize`:@@company-reports-value-active:Active`,
  "INACTIVE": () => $localize`:@@company-reports-value-inactive:Inactive`,
  "SUSPENDED": () => $localize`:@@company-reports-value-suspended:Suspended`,
  "TERMINATED": () => $localize`:@@company-reports-value-terminated:Terminated`,
  "APPROVED": () => $localize`:@@company-reports-value-approved:Approved`,
  "PENDING_APPROVAL": () => $localize`:@@company-reports-value-pending-approval:Pending approval`,
  "PENDING": () => $localize`:@@company-reports-value-pending:Pending`,
  "REJECTED": () => $localize`:@@company-reports-value-rejected:Rejected`,
  "CANCELLED": () => $localize`:@@company-reports-value-cancelled:Cancelled`,
  "PAID": () => $localize`:@@company-reports-value-paid:Paid`,
  "SETTLED": () => $localize`:@@company-reports-value-settled:Settled`,
  "RETURNED": () => $localize`:@@company-reports-value-returned:Returned`,
  "BANK_TRANSFER": () => $localize`:@@company-reports-value-bank-transfer:Bank transfer`,
  "CASH": () => $localize`:@@company-reports-value-cash:Cash`,
  "SUBMISSION_UNKNOWN": () => $localize`:@@company-reports-value-submission-unknown:Submission unknown`,
  "PROCESSING": () => $localize`:@@company-reports-value-processing:Processing`,
  "SUBMITTED": () => $localize`:@@company-reports-value-submitted:Submitted`,
  "RECONCILED": () => $localize`:@@company-reports-value-reconciled:Reconciled`,
  "REGULAR_SALARY": () => $localize`:@@company-reports-value-regular-salary:Regular salary`,
  "INDIVIDUAL": () => $localize`:@@company-reports-value-individual:Individual`,
  "BULK": () => $localize`:@@company-reports-value-bulk:Bulk`,
  "OFF_CYCLE": () => $localize`:@@company-reports-value-off-cycle:Off-cycle`,
  "SUPPLEMENTARY": () => $localize`:@@company-reports-value-supplementary:Supplementary`,
  "RETROACTIVE": () => $localize`:@@company-reports-value-retroactive:Retroactive`,
  "CORRECTION": () => $localize`:@@company-reports-value-correction:Correction`,
  "TERMINATION": () => $localize`:@@company-reports-value-termination:Termination`,
  "MANUAL": () => $localize`:@@company-reports-value-manual:Manual`,
  "IMPORT": () => $localize`:@@company-reports-value-import:Import`,
};

export function reportName(report: CompanyReport) {
  return Object.hasOwn(reportNames, report.code) ? reportNames[report.code]() : report.name;
}

export function reportStatus(status: string) {
  if (status === 'EXPIRED') return $localize`:@@company-reports-expired:Expired`;
  if (status === 'PUBLISHED') return $localize`:@@company-reports-published:Published`;
  return label(status);
}

export function reportFieldName(field: string, fallback: string) {
  return Object.hasOwn(fieldNames, field) ? fieldNames[field]() : fallback;
}

const codedFields = new Set(['status', 'source', 'punchType', 'leaveType', 'paymentType', 'method', 'type']);
export function reportCellLabel(field: string, value: string) {
  return codedFields.has(field) && Object.hasOwn(valueNames, value) ? valueNames[value]() : value;
}
