import { activeLocale } from '../../../core/i18n/locale';
import { money } from '../../../shared/utils/format-money';
import { BillingKind, BillingRecord } from '../domain/billing.models';

export type Column = readonly [string, string];
const reference: Column = ['number', $localize`:@@platform-billing-reference:Reference`];
const company: Column = ['companyName', $localize`:@@platform-billing-company-2:Company`];
const state: Column = ['status', $localize`:@@platform-billing-status:Status`];
const created: Column = ['createdAt', $localize`:@@platform-billing-registered:Registered`];
const value: Column = ['amount', $localize`:@@platform-billing-amount:Amount`];
export const ageingLabels = [$localize`:@@platform-billing-current:Current`, $localize`:@@platform-billing-1-30-days:1–30 days`, $localize`:@@platform-billing-31-60-days:31–60 days`, $localize`:@@platform-billing-61-90-days:61–90 days`, $localize`:@@platform-billing-over-90-days:Over 90 days`];
export const columns: Record<BillingKind, Column[]> = {
  INVOICE: [reference, company, ['issuedAt', $localize`:@@platform-billing-issued:Issued`], ['dueAt', $localize`:@@platform-billing-due-date:Due date`], ['total', $localize`:@@platform-billing-total:Total`], ['outstanding', $localize`:@@platform-billing-outstanding:Outstanding`], state],
  PAYMENT: [['reference', $localize`:@@platform-billing-reference:Reference`], company, ['provider', $localize`:@@platform-billing-provider:Provider`], value, ['updatedAt', $localize`:@@platform-billing-last-update:Last update`], state],
  PAYMENT_ALLOCATION: [['paymentId', $localize`:@@platform-billing-receipt:Receipt`], ['invoiceId', $localize`:@@platform-billing-invoice:Invoice`], company, value, ['actor', $localize`:@@platform-billing-applied-by:Applied by`], created, state],
  RECEIPT: [reference, company, ['issuedAt', $localize`:@@platform-billing-issued:Issued`], value, state],
  CREDIT_NOTE: [reference, company, ['originalNumber', $localize`:@@platform-billing-original-invoice:Original invoice`], value, ['issuedAt', $localize`:@@platform-billing-issued:Issued`], state],
  REFUND: [['id', $localize`:@@platform-billing-reference:Reference`], company, value, ['reason', $localize`:@@platform-billing-reason:Reason`], created, state],
  SCHEDULE: [['key', $localize`:@@platform-billing-schedule:Schedule`], company, ['nextAt', $localize`:@@platform-billing-next-invoice:Next invoice`], ['intervalMonths', $localize`:@@platform-billing-interval-months:Interval (months)`], ['currency', $localize`:@@platform-billing-currency:Currency`], state],
  OUTBOX: [['event', $localize`:@@platform-billing-event:Event`], company, ['attempts', $localize`:@@platform-billing-attempts:Attempts`], created, state],
  ACCOUNT: [['name', $localize`:@@platform-billing-billing-name:Billing name`], company, ['taxId', $localize`:@@platform-billing-tax-id:Tax ID`], ['email', $localize`:@@platform-billing-billing-email:Billing email`], state],
  ACCOUNT_HISTORY: [['name', $localize`:@@platform-billing-billing-name:Billing name`], company, ['taxId', $localize`:@@platform-billing-tax-id:Tax ID`], ['email', $localize`:@@platform-billing-billing-email:Billing email`], created],
  STATEMENT: [['key', $localize`:@@platform-billing-import-reference:Import reference`], company, ['count', $localize`:@@platform-billing-entries:Entries`], ['importedBy', $localize`:@@platform-billing-imported-by:Imported by`], created, state],
  BANK_ENTRY: [['reference', $localize`:@@platform-billing-bank-reference:Bank reference`], company, ['occurredAt', $localize`:@@platform-billing-movement-date:Movement date`], value, state],
  RECONCILIATION: [['entryId', $localize`:@@platform-billing-bank-entry:Bank entry`], company, ['paymentId', $localize`:@@platform-billing-payment:Payment`], ['actor', $localize`:@@platform-billing-reconciled-by:Reconciled by`], created, state],
  TAX_RULE: [['version', $localize`:@@platform-billing-version:Version`], company, ['basisPoints', $localize`:@@platform-billing-rate:Rate`], ['validFrom', $localize`:@@platform-billing-effective-from:Effective from`], ['validUntil', $localize`:@@platform-billing-effective-until:Effective until`], state],
  SERIES: [['prefix', $localize`:@@platform-billing-series:Series`], company, ['documentType', $localize`:@@platform-billing-document-type:Document type`], ['counter', $localize`:@@platform-billing-last-number:Last number`], ['validationReference', $localize`:@@platform-billing-validation-reference:Validation reference`], state],
  AUDIT: [['event', $localize`:@@platform-billing-operation:Operation`], company, ['actor', $localize`:@@platform-billing-actor:Actor`], ['target', $localize`:@@platform-billing-record-reference:Record reference`], created, state],
};

export const statuses: Partial<Record<BillingKind, string[]>> = {
  INVOICE: ['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID'],
  PAYMENT: ['PENDING', 'CONFIRMED', 'FAILED'],
  REFUND: ['REQUESTED', 'APPROVED', 'COMPLETED', 'REJECTED'],
  SCHEDULE: ['ACTIVE', 'CANCELLED'],
  OUTBOX: ['PENDING', 'RETRY', 'DEAD', 'PROCESSED_INTERNAL', 'PUBLISHED'],
  BANK_ENTRY: ['UNMATCHED', 'DISPUTED', 'MATCHED'],
  RECONCILIATION: ['MATCHED', 'REVERSED'],
};

export const detailColumns: Partial<Record<BillingKind, Column[]>> = {
  INVOICE: [['id', $localize`:@@platform-billing-record-id:Record ID`], ['paid', $localize`:@@platform-billing-paid:Paid`], ['credited', $localize`:@@platform-billing-credit-applied:Credit applied`], ['tax', $localize`:@@platform-billing-tax:Tax`],
    ['subscriptionId', $localize`:@@platform-billing-subscription:Subscription`], ['originalInvoiceId', $localize`:@@platform-billing-original-invoice:Original invoice`], ['reason', $localize`:@@platform-billing-reason:Reason`]],
  PAYMENT: [['id', $localize`:@@platform-billing-record-id:Record ID`], ['invoiceId', $localize`:@@platform-billing-initial-invoice:Initial invoice`], ['allocated', $localize`:@@platform-billing-applied:Applied`], ['availableToAllocate', $localize`:@@platform-billing-available-to-apply:Available to apply`],
    ['requestedBy', $localize`:@@platform-billing-recorded-by:Recorded by`], ['confirmedBy', $localize`:@@platform-billing-confirmed-by:Confirmed by`], ['confirmedAt', $localize`:@@platform-billing-confirmed:Confirmed`], ['evidence', $localize`:@@platform-billing-evidence:Evidence`]],
  RECEIPT: [['invoiceId', $localize`:@@platform-billing-invoice:Invoice`], ['paymentId', $localize`:@@platform-billing-payment:Payment`]],
  CREDIT_NOTE: [['invoiceId', $localize`:@@platform-billing-invoice:Invoice`], ['reason', $localize`:@@platform-billing-reason:Reason`]],
  REFUND: [['paymentId', $localize`:@@platform-billing-payment:Payment`], ['requestedBy', $localize`:@@platform-billing-requested-by:Requested by`], ['approvedBy', $localize`:@@platform-billing-reviewed-by:Reviewed by`], ['executedBy', $localize`:@@platform-billing-completed-by:Completed by`],
    ['completedAt', $localize`:@@platform-billing-completed:Completed`], ['evidence', $localize`:@@platform-billing-evidence:Evidence`]],
  ACCOUNT: [['address', $localize`:@@platform-billing-billing-address:Billing address`], ['updatedAt', $localize`:@@platform-billing-last-change:Last change`]],
  ACCOUNT_HISTORY: [['address', $localize`:@@platform-billing-billing-address:Billing address`]],
  BANK_ENTRY: [['paymentId', $localize`:@@platform-billing-payment:Payment`], ['reconciliationId', $localize`:@@platform-billing-reconciliation:Reconciliation`], ['reviewReason', $localize`:@@platform-billing-discrepancy:Discrepancy`], ['reviewedBy', $localize`:@@platform-billing-reviewed-by:Reviewed by`], ['reviewedAt', $localize`:@@platform-billing-reviewed:Reviewed`]],
  RECONCILIATION: [['id', $localize`:@@platform-billing-record-id:Record ID`], ['amount', $localize`:@@platform-billing-matched-amount:Matched amount`], ['reversalReason', $localize`:@@platform-billing-reversal-reason:Reversal reason`], ['reversedBy', $localize`:@@platform-billing-reversed-by:Reversed by`], ['reversedAt', $localize`:@@platform-billing-reversed:Reversed`]],
  AUDIT: [['reason', $localize`:@@platform-billing-reason:Reason`]],
  TAX_RULE: [['legalReference', $localize`:@@platform-billing-fiscal-reference:Fiscal reference`]],
  OUTBOX: [['invoiceId', $localize`:@@platform-billing-invoice:Invoice`], ['paymentId', $localize`:@@platform-billing-payment:Payment`]],
  SCHEDULE: [['subscriptionId', $localize`:@@platform-billing-subscription:Subscription`], ['dueDays', $localize`:@@platform-billing-payment-term-days:Payment term (days)`], ['automatic', $localize`:@@platform-billing-automatic:Automatic`]],
};

const labels: Readonly<Record<string, string>> = {
  DRAFT: $localize`:@@platform-billing-draft:Draft`,
  ISSUED: $localize`:@@platform-billing-issued:Issued`,
  PARTIALLY_PAID: $localize`:@@platform-billing-partially-paid:Partially paid`,
  PAID: $localize`:@@platform-billing-paid:Paid`,
  PENDING: $localize`:@@platform-billing-pending:Pending`,
  CONFIRMED: $localize`:@@platform-billing-confirmed:Confirmed`,
  FAILED: $localize`:@@platform-billing-failed:Failed`,
  REQUESTED: $localize`:@@platform-billing-requested:Requested`,
  APPROVED: $localize`:@@platform-billing-approved:Approved`,
  COMPLETED: $localize`:@@platform-billing-completed:Completed`,
  REJECTED: $localize`:@@platform-billing-rejected:Rejected`,
  ACTIVE: $localize`:@@platform-billing-active:Active`,
  CANCELLED: $localize`:@@platform-billing-cancelled:Cancelled`,
  RETRY: $localize`:@@platform-billing-retry:Retry`,
  DEAD: $localize`:@@platform-billing-dead:Dead`,
  PROCESSED_INTERNAL: $localize`:@@platform-billing-processed-internal:Processed internal`,
  PUBLISHED: $localize`:@@platform-billing-published:Published`,
  UNMATCHED: $localize`:@@platform-billing-unmatched:Unmatched`,
  DISPUTED: $localize`:@@platform-billing-disputed:Disputed`,
  MATCHED: $localize`:@@platform-billing-matched:Matched`,
  REVERSED: $localize`:@@platform-billing-reversed:Reversed`,
  OVERDUE: $localize`:@@platform-billing-overdue:Overdue`,
  INVOICE: $localize`:@@platform-billing-invoice:Invoice`,
  RECEIPT: $localize`:@@platform-billing-receipt:Receipt`,
  CREDIT_NOTE: $localize`:@@platform-billing-credit-note:Credit note`,
  DEBIT_NOTE: $localize`:@@platform-billing-debit-note:Debit note`,
};

export const statusLabel = (value: string) => labels[value.toUpperCase()] ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, char => char.toUpperCase());
export function statusTone(status: string) {
  if (['PAID', 'CONFIRMED', 'COMPLETED', 'MATCHED', 'ACTIVE', 'PROCESSED_INTERNAL', 'PUBLISHED'].includes(status)) {
    return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400';
  }
  if (['FAILED', 'DEAD', 'REJECTED', 'OVERDUE'].includes(status)) return 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400';
  if (['PENDING', 'REQUESTED', 'PARTIALLY_PAID', 'UNMATCHED', 'DISPUTED', 'RETRY'].includes(status)) return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400';
  return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
}

function minor(value: unknown) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value ?? '0'));
  return match ? BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0')) : 0n;
}
export function openBalance(record: BillingRecord) {
  const balance = minor(record.data['total']) - minor(record.data['credited']) - minor(record.data['paid']);
  const result = balance > 0n ? balance : 0n;
  return `${result / 100n}.${String(result % 100n).padStart(2, '0')}`;
}
const date = new Intl.DateTimeFormat(activeLocale(), { timeZone: 'Africa/Luanda', dateStyle: 'medium' });
export function cell(record: BillingRecord, key: string): string {
  const value = Object.hasOwn(record, key) ? record[key as keyof BillingRecord] : record.data[key];
  if (key === 'number') return String(value || record.key);
  if (key === 'target') return String(record.data['invoiceId'] || record.data['paymentId'] || record.data['entryId'] || record.data['id'] || '—');
  if (key === 'outstanding') return record.status === 'DRAFT' ? '—' : money(openBalance(record), String(record.data['currency']));
  if (value == null || value === '') return '—';
  if (key === 'status') return statusLabel(String(value));
  if (['amount', 'total', 'paid', 'credited', 'tax', 'allocated', 'availableToAllocate'].includes(key)) return money(String(value), String(record.data['currency'] ?? ''));
  if (key === 'basisPoints') return (Number(value) / 100).toFixed(2) + '%';
  if (key.endsWith('At') || key.startsWith('valid')) {
    const day = new Date(String(value));
    return Number.isFinite(day.getTime()) ? date.format(day) : '—';
  }
  return typeof value === 'boolean' ? (value ? $localize`:@@platform-billing-yes:Yes` : $localize`:@@platform-billing-no:No`) : String(value);
}
