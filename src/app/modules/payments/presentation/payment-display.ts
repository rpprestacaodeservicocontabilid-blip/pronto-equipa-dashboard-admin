import { PaymentDirectory } from '../domain/payment.models';
import { companyPaymentLabel } from './company-payment-labels';

export interface Column {
  key: string;
  label: string;
}

const field = (key: string, label: string): Column => ({ key, label });
const identifier = field('id', $localize`:@@payments-reference:Reference`);
const company = field('companyId', $localize`:@@payments-company:Company`);
const amount = field('amount', $localize`:@@payments-amount:Amount`);
const status = field('status', $localize`:@@payments-status:Status`);
const created = field('createdAt', $localize`:@@payments-registered:Registered`);
const provider = field('providerId', $localize`:@@payments-provider:Provider`);

export const columns: Record<PaymentDirectory, Column[]> = {
  instructions: [identifier, company, field('payrollResultId', $localize`:@@payments-payroll-result:Payroll result`), amount, status, created],
  orders: [identifier, company, provider, amount, status, field('submittedAt', $localize`:@@payments-submitted:Submitted`), created],
  batches: [field('code', $localize`:@@payments-batch:Batch`), company, field('totalAmount', $localize`:@@payments-total:Total`), status, field('approvedAt', $localize`:@@payments-approved:Approved`), created],
  transactions: [identifier, company, field('providerReference', $localize`:@@payments-bank-reference:Bank reference`), amount, status, field('settledAt', $localize`:@@payments-settled:Settled`)],
  returns: [identifier, company, field('transactionId', $localize`:@@payments-transaction:Transaction`), amount, field('returnedAt', $localize`:@@payments-returned:Returned`)],
  reconciliations: [identifier, company, field('transactionId', $localize`:@@payments-transaction:Transaction`), field('externalAmount', $localize`:@@payments-bank-amount:Bank amount`), status, created],
  integrations: [provider, company, field('providerType', $localize`:@@payments-type:Type`), status, created],
  files: [identifier, company, status, field('rowCount', $localize`:@@payments-rows:Rows`), field('importedBy', $localize`:@@payments-imported-by:Imported by`), created],
  policies: [company, field('baseApprovals', $localize`:@@payments-approvers:Approvers`), field('highValueThreshold', $localize`:@@payments-high-value-threshold:High-value threshold`),
    field('highValueApprovals', $localize`:@@payments-high-value-approvers:High-value approvers`), field('active', $localize`:@@payments-active:Active`)],
  audit: [field('action', $localize`:@@payments-operation:Operation`), company, field('actorUserId', $localize`:@@payments-actor:Actor`), field('entityType', $localize`:@@payments-resource:Resource`),
    field('entityId', $localize`:@@payments-resource-reference:Resource reference`), created],
};

export const relatedColumns: Partial<Record<PaymentDirectory, Column[]>> = {
  instructions: [field('paymentType', $localize`:@@payments-payment-type:Payment type`), field('method', $localize`:@@payments-method:Method`)],
  orders: [field('instructionId', $localize`:@@payments-instruction:Instruction`), field('batchId', $localize`:@@payments-batch:Batch`)],
  transactions: [field('orderId', $localize`:@@payments-order:Order`), created],
  reconciliations: [field('resolvedAt', $localize`:@@payments-resolved:Resolved`)],
};

export const eventColumns = [field('action', $localize`:@@payments-operation:Operation`), field('actorUserId', $localize`:@@payments-actor:Actor`), created];
export const attemptColumns = [
  field('attemptNumber', $localize`:@@payments-attempt:Attempt`), status, field('providerReference', $localize`:@@payments-bank-reference:Bank reference`),
  field('responseCode', $localize`:@@payments-response-code:Response code`), field('errorCode', $localize`:@@payments-error-code:Error code`),
  field('startedAt', $localize`:@@payments-started:Started`), field('completedAt', $localize`:@@payments-completed:Completed`),
];
export const integrationHistoryColumns = [
  field('orderId', $localize`:@@payments-order:Order`), ...attemptColumns.filter(column => column.key !== 'providerReference'),
];

const paymentStates = [
  'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SUBMITTED', 'PROCESSING', 'SUBMISSION_UNKNOWN',
  'SETTLED', 'PARTIALLY_SETTLED', 'RECONCILED', 'REJECTED', 'FAILED', 'RETURNED',
  'CANCELLED', 'RECONCILIATION_EXCEPTION',
];
export const filtersByView: Partial<Record<PaymentDirectory, string[]>> = {
  instructions: paymentStates,
  orders: paymentStates,
  batches: ['DRAFT', 'VALIDATED', 'SUBMITTED', 'APPROVED', 'PROCESSING', 'SETTLED', 'PARTIALLY_SETTLED', 'SUBMISSION_UNKNOWN', 'REJECTED', 'FAILED'],
  transactions: paymentStates,
  reconciliations: ['PENDING', 'MATCHED', 'RECONCILIATION_EXCEPTION', 'RESOLVED'],
  integrations: ['ACTIVE', 'INACTIVE', 'PENDING'],
  files: ['IMPORTED', 'RECONCILED'],
};
export const incidentStates = {
  pending: ['PENDING_APPROVAL', 'APPROVED', 'SUBMITTED', 'PROCESSING', 'SUBMISSION_UNKNOWN', 'PARTIALLY_SETTLED'],
  failed: ['FAILED', 'REJECTED'],
};

const labels: Readonly<Record<string, string>> = {
  DRAFT: $localize`:@@payments-draft:Draft`,
  PENDING_APPROVAL: $localize`:@@payments-pending-approval:Pending approval`,
  APPROVED: $localize`:@@payments-approved:Approved`,
  SUBMITTED: $localize`:@@payments-submitted:Submitted`,
  PROCESSING: $localize`:@@payments-processing:Processing`,
  SUBMISSION_UNKNOWN: $localize`:@@payments-submission-unknown:Submission unknown`,
  SETTLED: $localize`:@@payments-settled:Settled`,
  PARTIALLY_SETTLED: $localize`:@@payments-partially-settled:Partially settled`,
  RECONCILED: $localize`:@@payments-reconciled:Reconciled`,
  REJECTED: $localize`:@@payments-rejected:Rejected`,
  FAILED: $localize`:@@payments-failed:Failed`,
  RETURNED: $localize`:@@payments-returned:Returned`,
  CANCELLED: $localize`:@@payments-cancelled:Cancelled`,
  RECONCILIATION_EXCEPTION: $localize`:@@payments-reconciliation-exception:Reconciliation exception`,
  VALIDATED: $localize`:@@payments-validated:Validated`,
  PENDING: $localize`:@@payments-pending:Pending`,
  MATCHED: $localize`:@@payments-matched:Matched`,
  RESOLVED: $localize`:@@payments-resolved:Resolved`,
  ACTIVE: $localize`:@@payments-active:Active`,
  INACTIVE: $localize`:@@payments-inactive:Inactive`,
  IMPORTED: $localize`:@@payments-imported:Imported`,
  STATUS: $localize`:@@payments-status:Status`,
  COMPANY: $localize`:@@payments-company:Company`,
  PROVIDER: $localize`:@@payments-provider:Provider`,
  BANK_TRANSFER: $localize`:@@payments-bank-transfer:Bank transfer`,
  MOBILE_MONEY: $localize`:@@payments-mobile-money:Mobile money`,
  SALARY: $localize`:@@payments-salary:Salary`,
  OPERATIONS: $localize`:@@payments-operations:Operations`,
  INTEGRATIONS: $localize`:@@payments-integrations:Integrations`,
  REPORTS: $localize`:@@payments-reports:Reports`,
  AUDIT: $localize`:@@payments-audit:Audit`,
  POLICIES: $localize`:@@payments-policies:Policies`,
};

export function label(value: string): string {
  const translated = labels[value.toUpperCase()] ?? companyPaymentLabel(value);
  return translated !== value ? translated : value.toLowerCase().replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase());
}

export function statusTone(value: string) {
  if (['SETTLED', 'RECONCILED', 'MATCHED', 'RESOLVED', 'ACTIVE', 'IMPORTED'].includes(value)) {
    return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400';
  }
  if (['FAILED', 'REJECTED', 'RETURNED', 'RECONCILIATION_EXCEPTION'].includes(value)) {
    return 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400';
  }
  if (['PENDING', ...incidentStates.pending].includes(value)) {
    return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400';
  }
  return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
}

export { money } from '../../../shared/utils/format-money';
