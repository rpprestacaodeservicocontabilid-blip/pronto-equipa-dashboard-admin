import { HttpErrorResponse } from '@angular/common/http';
import type { Column } from './payment-display';

const columnLabels: Record<string, () => string> = {
  id: () => $localize`:@@company-payments-column-id:Reference`,
  payrollResultId: () => $localize`:@@company-payments-column-payroll-result-id:Payroll result`,
  code: () => $localize`:@@company-payments-column-code:Batch`,
  totalAmount: () => $localize`:@@company-payments-column-total-amount:Total`,
  createdAt: () => $localize`:@@company-payments-column-created-at:Registered`,
  submittedAt: () => $localize`:@@company-payments-column-submitted-at:Submitted`,
  approvedAt: () => $localize`:@@company-payments-column-approved-at:Approved`,
  providerReference: () => $localize`:@@company-payments-column-provider-reference:Bank reference`,
  settledAt: () => $localize`:@@company-payments-column-settled-at:Settled`,
  transactionId: () => $localize`:@@company-payments-column-transaction-id:Transaction`,
  returnedAt: () => $localize`:@@company-payments-column-returned-at:Returned`,
  externalAmount: () => $localize`:@@company-payments-column-external-amount:Bank amount`,
  providerType: () => $localize`:@@company-payments-column-provider-type:Type`,
  bankCode: () => $localize`:@@company-payments-column-bank-code:Bank`,
  accountIdentifier: () => $localize`:@@company-payments-column-account-identifier:Identifier`,
  attemptNumber: () => $localize`:@@company-payments-column-attempt-number:Attempt`,
  responseCode: () => $localize`:@@company-payments-column-response-code:Response code`,
  errorCode: () => $localize`:@@company-payments-column-error-code:Error code`,
  startedAt: () => $localize`:@@company-payments-column-started-at:Started`,
  completedAt: () => $localize`:@@company-payments-column-completed-at:Completed`,
  providerId: () => $localize`:@@company-payments-provider:Provider`,
  amount: () => $localize`:@@company-payments-amount:Amount`,
  status: () => $localize`:@@company-payments-status:Status`,
  accountName: () => $localize`:@@company-payments-account-name:Account name`,
  currency: () => $localize`:@@company-payments-currency:Currency`,
};

export function companyPaymentColumn(column: Column): Column {
  return { ...column, label: Object.hasOwn(columnLabels, column.key) ? columnLabels[column.key]() : column.label };
}

const valueLabels: Record<string, () => string> = {
  DISABLED: () => $localize`:@@company-payments-value-disabled:Disabled`,
  COMPLETED: () => $localize`:@@company-payments-value-completed:Completed`,
  DRAFT: () => $localize`:@@company-payments-value-draft:Draft`,
  PENDING_APPROVAL: () => $localize`:@@company-payments-value-pending-approval:Pending approval`,
  APPROVED: () => $localize`:@@company-payments-value-approved:Approved`,
  SUBMITTED: () => $localize`:@@company-payments-value-submitted:Submitted`,
  PROCESSING: () => $localize`:@@company-payments-value-processing:Processing`,
  SUBMISSION_UNKNOWN: () => $localize`:@@company-payments-value-submission-unknown:Submission unknown`,
  SETTLED: () => $localize`:@@company-payments-value-settled:Settled`,
  PARTIALLY_SETTLED: () => $localize`:@@company-payments-value-partially-settled:Partially settled`,
  RECONCILED: () => $localize`:@@company-payments-value-reconciled:Reconciled`,
  REJECTED: () => $localize`:@@company-payments-value-rejected:Rejected`,
  FAILED: () => $localize`:@@company-payments-value-failed:Failed`,
  RETURNED: () => $localize`:@@company-payments-value-returned:Returned`,
  CANCELLED: () => $localize`:@@company-payments-value-cancelled:Cancelled`,
  RECONCILIATION_EXCEPTION: () => $localize`:@@company-payments-value-reconciliation-exception:Reconciliation exception`,
  VALIDATED: () => $localize`:@@company-payments-value-validated:Validated`,
  PENDING: () => $localize`:@@company-payments-value-pending:Pending`,
  MATCHED: () => $localize`:@@company-payments-value-matched:Matched`,
  RESOLVED: () => $localize`:@@company-payments-value-resolved:Resolved`,
  ACTIVE: () => $localize`:@@company-payments-value-active:Active`,
  INACTIVE: () => $localize`:@@company-payments-value-inactive:Inactive`,
  IMPORTED: () => $localize`:@@company-payments-value-imported:Imported`,
  VERIFIED: () => $localize`:@@company-payments-value-verified:Verified`,
  PENDING_VERIFICATION: () => $localize`:@@company-payments-value-pending-verification:Pending verification`,
  REGULAR_SALARY: () => $localize`:@@company-payments-value-regular-salary:Regular salary`,
  INDIVIDUAL: () => $localize`:@@company-payments-value-individual:Individual`,
  BULK: () => $localize`:@@company-payments-value-bulk:Bulk`,
  OFF_CYCLE: () => $localize`:@@company-payments-value-off-cycle:Off-cycle`,
  SUPPLEMENTARY: () => $localize`:@@company-payments-value-supplementary:Supplementary`,
  RETROACTIVE: () => $localize`:@@company-payments-value-retroactive:Retroactive`,
  CORRECTION: () => $localize`:@@company-payments-value-correction:Correction`,
  TERMINATION: () => $localize`:@@company-payments-value-termination:Termination`,
  BANK: () => $localize`:@@company-payments-value-bank:Bank`,
  GATEWAY: () => $localize`:@@company-payments-value-gateway:Payment gateway`,
  FILE_PROVIDER: () => $localize`:@@company-payments-value-file-provider:File provider`,
  STATUS_QUERY: () => $localize`:@@company-payments-value-status-query:Status query`,
  TRANSFER_SUBMISSION: () => $localize`:@@company-payments-value-transfer-submission:Transfer submission`,
  "payments.instruction.created": () => $localize`:@@company-payments-value-payments-instruction-created:Instruction created`,
  "payments.instruction.cancelled": () => $localize`:@@company-payments-value-payments-instruction-cancelled:Instruction cancelled`,
  "payments.instruction.beneficiary-updated": () => $localize`:@@company-payments-value-payments-instruction-beneficiary-updated:Beneficiary updated`,
};

export function companyPaymentLabel(value: string): string {
  return Object.hasOwn(valueLabels, value) ? valueLabels[value]() : value;
}

export class CompanyPaymentInputError extends Error {}

export function companyPaymentError(error: unknown, uncertainSubmission = false): string {
  if (!(error instanceof HttpErrorResponse)) {
    if (error instanceof CompanyPaymentInputError) return error.message;
    if (uncertainSubmission) return $localize`:@@company-payments-error-check-status:Check the recorded status and the provider before sending the payment again.`;
    return $localize`:@@company-payments-error-unexpected:An unexpected payment error occurred. Try again.`;
  }
  const body = error.error;
  const message = typeof body?.error === 'string' ? body.error : body?.error?.message ?? body?.message;
  const exactMessages: Record<string, () => string> = {
    "Payment instructions can only be created from a closed, non-simulation payroll run.": () => $localize`:@@company-payments-payroll-closed:Payment instructions can only be created from a closed, non-simulation payroll run.`,
    "Zero or negative payroll results cannot be paid as a regular payment instruction.": () => $localize`:@@company-payments-payroll-positive:Zero or negative payroll results cannot be paid as a regular payment instruction.`,
    "Payment amount must match the closed payroll result exactly.": () => $localize`:@@company-payments-payroll-amount:Payment amount must match the closed payroll result exactly.`,
    "Payment currency must match the closed payroll result.": () => $localize`:@@company-payments-payroll-currency:Payment currency must match the closed payroll result.`,
    "Only instructions that have not been submitted to a provider can be cancelled.": () => $localize`:@@company-payments-cancel-submitted:Only instructions that have not been submitted to a provider can be cancelled.`,
    "An instruction already attached to a batch cannot be cancelled.": () => $localize`:@@company-payments-cancel-batched:An instruction already attached to a batch cannot be cancelled.`,
    "Beneficiary details cannot be changed after provider submission.": () => $localize`:@@company-payments-beneficiary-submitted:Beneficiary details cannot be changed after provider submission.`,
    "Beneficiary details cannot be changed after the instruction is added to a batch.": () => $localize`:@@company-payments-beneficiary-batched:Beneficiary details cannot be changed after the instruction is added to a batch.`,
    "Only draft batches can be changed.": () => $localize`:@@company-payments-draft-changes:Only draft batches can be changed.`,
    "Add at least one payment instruction before validation.": () => $localize`:@@company-payments-batch-requires-instruction:Add at least one payment instruction before validation.`,
    "The source account must be verified and match the batch currency.": () => $localize`:@@company-payments-batch-source-currency:The source account must be verified and match the batch currency.`,
    "Only validated batches can be submitted for approval.": () => $localize`:@@company-payments-batch-needs-validation:Only validated batches can be submitted for approval.`,
    "Only submitted batches can be approved.": () => $localize`:@@company-payments-batch-needs-submission:Only submitted batches can be approved.`,
    "Payment batch has already changed state. Reload before approving.": () => $localize`:@@company-payments-batch-changed:Payment batch has already changed state. Reload before approving.`,
    "Only approved batches can be executed.": () => $localize`:@@company-payments-batch-approved:Only approved batches can be executed.`,
    "The approved source account is no longer verified; the batch must be reviewed and approved again.": () => $localize`:@@company-payments-batch-source-unverified:The approved source account is no longer verified; the batch must be reviewed and approved again.`,
    "A real, tenant-configured payment provider adapter is required. Batch execution was not submitted.": () => $localize`:@@company-payments-batch-provider-unavailable:A real, tenant-configured payment provider adapter is required. Batch execution was not submitted.`,
    "Payment batch was claimed by another execution.": () => $localize`:@@company-payments-batch-claimed:Payment batch was claimed by another execution.`,
    "Provider status queries are available for pending orders.": () => $localize`:@@company-payments-status-pending-only:Provider status queries are available for pending orders.`,
    "The provider has not supplied valid settlement evidence.": () => $localize`:@@company-payments-status-invalid-evidence:The provider has not supplied valid settlement evidence.`,
    "This provider has no installed adapter and cannot be activated.": () => $localize`:@@company-payments-provider-missing-adapter:This provider has no installed adapter and cannot be activated.`,
    "Statement file hash does not match its contents.": () => $localize`:@@company-payments-statement-hash:Statement file hash does not match its contents.`,
    "This statement movement belongs to another transaction.": () => $localize`:@@company-payments-movement-other-transaction:This statement movement belongs to another transaction.`,
    "The reconciliation exception has changed status.": () => $localize`:@@company-payments-reconciliation-changed:The reconciliation exception has changed status.`,
    "Only reconciliation exceptions can be resolved.": () => $localize`:@@company-payments-exception-only:Only reconciliation exceptions can be resolved.`,
    "Invalid financial value.": () => $localize`:@@company-payments-financial-value-invalid:Invalid financial value.`,
    "A payment instruction already exists for this payroll result.": () => $localize`:@@company-payments-duplicate-instruction:A payment instruction already exists for this payroll result.`,
    "A verified company bank account is required for a payment batch.": () => $localize`:@@company-payments-batch-account-required:A verified company bank account is required for a payment batch.`,
    "A payment batch cannot mix currencies.": () => $localize`:@@company-payments-batch-currency:A payment batch cannot mix currencies.`,
    "This payment instruction is already in a batch.": () => $localize`:@@company-payments-instruction-already-batched:This payment instruction is already in a batch.`,
    "The batch creator cannot approve the same payment batch.": () => $localize`:@@company-payments-batch-own-approval:The batch creator cannot approve the same payment batch.`,
    "This user has already decided on the payment batch.": () => $localize`:@@company-payments-batch-duplicate-decision:This user has already decided on the payment batch.`,
    "A batch approver cannot execute the same payment batch.": () => $localize`:@@company-payments-batch-approver-execution:A batch approver cannot execute the same payment batch.`,
    "An order already exists for this instruction. Verify its provider status before retrying.": () => $localize`:@@company-payments-existing-order:An order already exists for this instruction. Verify its provider status before retrying.`,
    "The configured provider does not support status queries.": () => $localize`:@@company-payments-provider-query-unsupported:The configured provider does not support status queries.`,
    "A receipt requires a confirmed settlement with bank evidence.": () => $localize`:@@company-payments-receipt-confirmation-required:A receipt requires a confirmed settlement with bank evidence.`,
    "A verified company bank account is required to import a statement.": () => $localize`:@@company-payments-statement-account-required:A verified company bank account is required to import a statement.`,
    "All bank statement rows must use the source account currency.": () => $localize`:@@company-payments-statement-currency:All bank statement rows must use the source account currency.`,
    "This statement reference is ambiguous.": () => $localize`:@@company-payments-statement-reference:This statement reference is ambiguous.`,
    "Resolution requires a reason and supporting evidence reference.": () => $localize`:@@company-payments-resolution-evidence:Resolution requires a reason and supporting evidence reference.`,
  };
  if (typeof message === 'string' && Object.hasOwn(exactMessages, message)) return exactMessages[message]();
  if (uncertainSubmission && (error.status === 0 || error.status >= 500)) {
    return $localize`:@@company-payments-error-check-status:Check the recorded status and the provider before sending the payment again.`;
  }
  switch (error.status) {
    case 0: return $localize`:@@company-payments-error-connection:Unable to connect to the payments service.`;
    case 400: return $localize`:@@company-payments-error-validation:Check the payment data and try again.`;
    case 401: return $localize`:@@company-payments-error-session:Your session has expired. Sign in again.`;
    case 403: return $localize`:@@company-payments-error-permission:You do not have permission to perform this payment operation.`;
    case 404: return $localize`:@@company-payments-error-missing-record:The requested payment record was not found.`;
    case 409: return $localize`:@@company-payments-error-conflict:The current state of the payment record prevents this operation. Refresh the records and check the requirements.`;
    case 413: return $localize`:@@company-payments-error-size:The file exceeds the allowed size.`;
    case 422: return $localize`:@@company-payments-error-validation:Check the payment data and try again.`;
    case 429: return $localize`:@@company-payments-error-limit:Too many payment requests. Wait before trying again.`;
    default: return $localize`:@@company-payments-error-unexpected:An unexpected payment error occurred. Try again.`;
  }
}
