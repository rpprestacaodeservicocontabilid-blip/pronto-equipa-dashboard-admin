import { BillingLine, BillingRecord } from './billing.models';

export interface Field {
  name: string;
  label: string;
  type?: 'number' | 'email' | 'date' | 'textarea' | 'select';
  options?: string[];
  min?: number;
  max?: number;
  pattern?: string;
  default?: string | number;
}
export interface BillingAction {
  id: string;
  permission: string;
  title: string;
  path: (record?: BillingRecord) => string;
  method?: 'PUT';
  fields?: Field[];
  lines?: true;
  key?: true;
  confirmation?: string;
  body?: Record<string, unknown>;
}
export type FormValues = Record<string, string | number | null>;
export const newBillingLine = (): BillingLine => ({
  description: '', quantity: 1, unitPrice: '', discount: '0.00', taxBasisPoints: null, taxRuleVersion: '',
});

const currency: Field = { name: 'currency', label: $localize`:@@platform-billing-currency-iso-code:Currency (ISO code)`, pattern: '[A-Z]{3}', default: 'AOA', max: 3 };
const amount: Field = { name: 'amount', label: $localize`:@@platform-billing-amount:Amount`, pattern: '[0-9]{1,12}(\\.[0-9]{1,2})?', max: 15 };
const identifier = (name: string, label: string): Field => ({
  name, label, pattern: '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}', max: 36,
});
const reason: Field = { name: 'reason', label: $localize`:@@platform-billing-reason:Reason`, type: 'textarea', max: 2000 };
const date = (name: string, label: string): Field => ({ name, label, type: 'date' });
const integer = (name: string, label: string, min: number, max: number, initial?: number): Field => ({
  name, label, type: 'number', min, max, default: initial,
});
const identity: Field[] = [
  { name: 'name', label: $localize`:@@platform-billing-legal-name:Legal name`, max: 200 }, { name: 'taxId', label: $localize`:@@platform-billing-tax-id:Tax ID`, max: 80 },
  { name: 'address', label: $localize`:@@platform-billing-fiscal-address:Fiscal address`, max: 500 }, { name: 'email', label: $localize`:@@platform-billing-billing-email:Billing email`, type: 'email', max: 254 },
];
const evidence: Field = { name: 'evidence', label: $localize`:@@platform-billing-bank-or-provider-evidence-reference:Bank or provider evidence reference`, type: 'textarea', max: 2000 };
const paymentFields: Field[] = [
  amount, { name: 'provider', label: $localize`:@@platform-billing-bank-or-provider:Bank or provider`, max: 80 },
  { name: 'reference', label: $localize`:@@platform-billing-external-transaction-reference:External transaction reference`, max: 120 },
];
const collection = (route: string) => () => route;
const transition = (route: string, verb: string) => (record?: BillingRecord) =>
  route + '/' + encodeURIComponent(record!.id) + '/' + verb;

const updateAccount: BillingAction = { id: 'account', permission: 'accounts:manage', title: $localize`:@@platform-billing-save-billing-details:Save billing details`, path: collection('account'), method: 'PUT', fields: identity };

export const mainActions: Readonly<Record<string, BillingAction>> = {
  payments: {
    id: 'record-unallocated', permission: 'payments:create', title: $localize`:@@platform-billing-register-unallocated-receipt:Register unallocated receipt`, path: collection('payments'),
    fields: [...paymentFields, currency],
  },
  invoices: {
    id: 'draft', permission: 'invoices:create', title: $localize`:@@platform-billing-create-invoice-draft:Create invoice draft`, path: collection('invoices'), fields: [currency, date('dueAt', $localize`:@@platform-billing-payment-due-date:Payment due date`)],
    lines: true, key: true,
  },
  schedules: {
    id: 'schedule', permission: 'schedules:manage', title: $localize`:@@platform-billing-create-schedule:Create schedule`, path: collection('schedules'), key: true, lines: true,
    fields: [identifier('subscriptionId', $localize`:@@platform-billing-subscription-id:Subscription ID`), currency, date('nextAt', $localize`:@@platform-billing-first-invoice-date:First invoice date`),
      integer('intervalMonths', $localize`:@@platform-billing-interval-months:Interval (months)`, 1, 12, 1), integer('dueDays', $localize`:@@platform-billing-payment-term-days:Payment term (days)`, 0, 365, 7)],
  },
  statements: {
    id: 'statement', permission: 'reconciliation:execute', title: $localize`:@@platform-billing-import-bank-entries:Import bank entries`, path: collection('statements'), key: true, fields: [
      { name: 'entries', label: $localize`:@@platform-billing-bank-entries-reference-amount-currency-date:Bank entries (reference, amount, currency, date)`, type: 'textarea' },
    ],
  },
  'tax-rules': {
    id: 'tax', permission: 'tax-rules:manage', title: $localize`:@@platform-billing-create-tax-version:Create tax version`, path: collection('tax-rules'),
    fields: [{ name: 'version', label: $localize`:@@platform-billing-version:Version`, max: 100 }, integer('basisPoints', $localize`:@@platform-billing-rate-in-basis-points:Rate in basis points`, 0, 10000),
      date('validFrom', $localize`:@@platform-billing-effective-from:Effective from`), date('validUntil', $localize`:@@platform-billing-effective-until-inclusive:Effective until inclusive`), { name: 'legalReference', label: $localize`:@@platform-billing-validated-fiscal-reference:Validated fiscal reference`, max: 1000 }],
    confirmation: $localize`:@@platform-billing-this-tax-version-is-immutable-once-saved:This tax version is immutable once saved.`,
  },
  series: {
    id: 'series', permission: 'document-series:manage', title: $localize`:@@platform-billing-configure-document-series:Configure document series`, path: collection('series'),
    fields: [{ name: 'documentType', label: $localize`:@@platform-billing-document-type:Document type`, type: 'select', options: ['FT', 'RC', 'NC', 'ND'], default: 'FT' },
      { name: 'prefix', label: $localize`:@@platform-billing-series-prefix:Series prefix`, max: 40 }, ...identity,
      { name: 'validationReference', label: $localize`:@@platform-billing-series-validation-reference:Series validation reference`, max: 200 }],
    confirmation: $localize`:@@platform-billing-check-the-issuer-and-validation-reference-a-configured-series-is-immutable:Check the issuer and validation reference. A configured series is immutable.`,
  },
  'billing-accounts': updateAccount,
};

const actions = {
  issue: { id: 'issue', permission: 'invoices:issue', title: $localize`:@@platform-billing-issue-invoice:Issue invoice`, path: transition('invoices', 'issue'), confirmation: $localize`:@@platform-billing-the-issue-operation-assigns-a-permanent-document-number-using-the-company-s:The issue operation assigns a permanent document number using the company’s validated series.` },
  validate: { id: 'validate', permission: 'invoices:validate', title: $localize`:@@platform-billing-validate-draft:Validate draft`, path: transition('invoices', 'validate') },
  payment: { id: 'payment', permission: 'payments:create', title: $localize`:@@platform-billing-record-payment:Record payment`, path: collection('payments'), fields: paymentFields },
  allocate: { id: 'allocate', permission: 'payments:allocate', title: $localize`:@@platform-billing-apply-receipt-to-invoice:Apply receipt to invoice`, path: transition('payments', 'allocations'),
    fields: [identifier('invoiceId', $localize`:@@platform-billing-invoice-id:Invoice ID`), amount], key: true },
  confirm: { id: 'confirm', permission: 'payments:confirm', title: $localize`:@@platform-billing-confirm-payment:Confirm payment`, path: transition('payments', 'confirm'), fields: [evidence],
    confirmation: $localize`:@@platform-billing-confirm-the-amount-and-reference-against-bank-or-provider-evidence-before-r:Confirm the amount and reference against bank or provider evidence before registering receipt.` },
  credit: { id: 'credit', permission: 'credit-notes:issue', title: $localize`:@@platform-billing-issue-credit-note:Issue credit note`, path: collection('credit-notes'), fields: [amount, reason], key: true,
    confirmation: $localize`:@@platform-billing-the-credit-note-reduces-the-outstanding-balance-and-creates-a-numbered-docu:The credit note reduces the outstanding balance and creates a numbered document.` },
  debit: { id: 'debit', permission: 'debit-notes:issue', title: $localize`:@@platform-billing-issue-debit-note:Issue debit note`, path: collection('debit-notes'), fields: [reason], lines: true, key: true,
    confirmation: $localize`:@@platform-billing-the-debit-note-creates-a-separate-numbered-document-linked-to-the-original:The debit note creates a separate numbered document linked to the original invoice.` },
  refund: { id: 'refund', permission: 'refunds:create', title: $localize`:@@platform-billing-request-refund:Request refund`, path: collection('refunds'), fields: [amount, reason], key: true },
  approve: { id: 'approve', permission: 'refunds:approve', title: $localize`:@@platform-billing-approve-refund:Approve refund`, path: transition('refunds', 'decision'), body: { approve: true },
    confirmation: $localize`:@@platform-billing-confirm-eligibility-and-the-amount-against-the-original-payment:Confirm eligibility and the amount against the original payment.` },
  reject: { id: 'reject', permission: 'refunds:approve', title: $localize`:@@platform-billing-reject-refund:Reject refund`, path: transition('refunds', 'decision'), body: { approve: false },
    confirmation: $localize`:@@platform-billing-reject-this-request-and-release-its-reserved-refund-amount:Reject this request and release its reserved refund amount.` },
  execute: { id: 'execute', permission: 'refunds:execute', title: $localize`:@@platform-billing-record-refund-completion:Record refund completion`, path: transition('refunds', 'execute'), fields: [evidence],
    confirmation: $localize`:@@platform-billing-use-the-evidence-of-the-completed-bank-or-provider-transfer-for-this-refund:Use the evidence of the completed bank or provider transfer for this refund.` },
  match: { id: 'match', permission: 'reconciliation:execute', title: $localize`:@@platform-billing-reconcile-entry:Reconcile entry`, path: collection('reconciliation'), fields: [identifier('paymentId', $localize`:@@platform-billing-confirmed-payment-id:Confirmed payment ID`)],
    confirmation: $localize`:@@platform-billing-check-the-company-amount-and-external-movement-reference-before-matching:Check the company, amount and external movement reference before matching.` },
  dispute: { id: 'dispute', permission: 'reconciliation:execute', title: $localize`:@@platform-billing-record-discrepancy:Record discrepancy`, path: transition('bank-entries', 'review'), fields: [reason] },
  reverse: { id: 'reverse', permission: 'reconciliation:reverse', title: $localize`:@@platform-billing-reverse-reconciliation:Reverse reconciliation`, path: transition('reconciliation', 'reverse'), fields: [reason],
    confirmation: $localize`:@@platform-billing-the-movement-returns-to-the-unmatched-queue-the-original-match-and-the-reve:The movement returns to the unmatched queue. The original match and the reversal reason remain in the audit history.` },
  cancel: { id: 'cancel', permission: 'schedules:manage', title: $localize`:@@platform-billing-cancel-schedule:Cancel schedule`, path: transition('schedules', 'cancel'), confirmation: $localize`:@@platform-billing-future-invoices-for-this-schedule-will-stop:Future invoices for this schedule will stop.` },
  retry: { id: 'retry', permission: 'schedules:manage', title: $localize`:@@platform-billing-retry-failed-event:Retry failed event`, path: transition('events', 'retry'), confirmation: $localize`:@@platform-billing-this-places-the-event-back-in-the-processing-queue:This places the event back in the processing queue.` },
} satisfies Record<string, BillingAction>;

export function actionsFor(record: BillingRecord, actor?: string): BillingAction[] {
  switch (record.kind) {
    case 'INVOICE':
      if (record.status === 'DRAFT') return [actions.validate, actions.issue];
      if (record.status === 'ISSUED' || record.status === 'PARTIALLY_PAID') return [actions.payment, actions.credit, actions.debit];
      return record.status === 'PAID' ? [actions.debit] : [];
    case 'PAYMENT':
      if (record.status === 'PENDING' && actor && String(record.data['requestedBy']) !== actor) return [actions.confirm];
      if (record.status !== 'CONFIRMED') return [];
      if (record.data['invoiceId']) return [actions.refund];
      return Number(record.data['availableToAllocate']) > 0 ? [actions.allocate, actions.refund] : [];
    case 'REFUND':
      if (record.status === 'REQUESTED' && actor && String(record.data['requestedBy']) !== actor) return [actions.approve, actions.reject];
      return record.status === 'APPROVED' ? [actions.execute] : [];
    case 'BANK_ENTRY': return ['UNMATCHED', 'DISPUTED'].includes(record.status) ? [actions.match, actions.dispute] : [];
    case 'RECONCILIATION': return record.status === 'MATCHED' ? [actions.reverse] : [];
    case 'ACCOUNT': return [updateAccount];
    case 'OUTBOX': return record.status === 'DEAD' ? [actions.retry] : [];
    case 'SCHEDULE': return record.status === 'ACTIVE' ? [actions.cancel] : [];
    default: return [];
  }
}

const atLuanda = (date: string, end = false) => new Date(date + (end ? 'T23:59:59.999+01:00' : 'T00:00:00+01:00')).toISOString();
const amountPattern = /^\d{1,12}(?:\.\d{1,2})?$/;
export function actionBody(action: BillingAction, values: FormValues, lines: BillingLine[], operationKey: string, record?: BillingRecord) {
  const body: Record<string, unknown> = { ...action.body };
  for (const field of action.fields ?? []) {
    const value = values[field.name];
    if (value === null || value === undefined || String(value).trim() === '') throw new Error($localize`:@@platform-billing-complete-the-required-fields:Complete the required fields.`);
    body[field.name] = field.type === 'date' ? atLuanda(String(value), field.name === 'dueAt' || field.name === 'validUntil')
      : typeof value === 'string' ? value.trim() : value;
  }
  if (action.key) body['operationKey'] = operationKey;
  if (action.lines) {
    if (!lines.every(line => line.description.trim() && line.taxRuleVersion.trim() && amountPattern.test(line.unitPrice)
      && amountPattern.test(line.discount) && Number(line.discount) <= Number(line.unitPrice) * Number(line.quantity)
      && Number.isInteger(line.quantity) && Number(line.quantity) > 0
      && Number.isInteger(line.taxBasisPoints) && Number(line.taxBasisPoints) >= 0 && Number(line.taxBasisPoints) <= 10000)) {
      throw new Error($localize`:@@platform-billing-check-the-description-quantity-prices-and-tax-version-of-each-line:Check the description, quantity, prices and tax version of each line.`);
    }
    body['lines'] = lines.map(line => ({ ...line, description: line.description.trim(), taxRuleVersion: line.taxRuleVersion.trim() }));
  }
  if (record && ['debit', 'credit', 'payment'].includes(action.id)) body['invoiceId'] = record.id;
  if (record && action.id === 'payment') body['currency'] = record.data['currency'];
  if (record && action.id === 'refund') body['paymentId'] = record.id;
  if (record && action.id === 'match') body['entryId'] = record.id;
  if (action.id === 'series') {
    body['issuer'] = Object.fromEntries(identity.map(field => [field.name, body[field.name]]));
    for (const field of identity) delete body[field.name];
  }
  if (action.id === 'statement') {
    const source = String(body['entries']).split(/\r?\n/).filter(line => line.trim());
    if (source.length > 1000) throw new Error($localize`:@@platform-billing-import-up-to-1-000-movements-per-statement:Import up to 1,000 movements per statement.`);
    body['entries'] = source.map((line, index) => {
      const [reference, amount, currency, date, extra] = line.split(/[,\t]/).map(value => value.trim());
      if (!reference || reference.length > 200 || !amountPattern.test(amount) || !/^[A-Z]{3}$/.test(currency)
        || !/^\d{4}-\d{2}-\d{2}$/.test(date) || extra !== undefined) {
        throw new Error($localize`:@@platform-billing-check-the-reference-amount-currency-and-iso-date-on-line:Check the reference, amount, currency and ISO date on line ${index + 1}:INTERPOLATION:.`);
      }
      return { reference, amount, currency, occurredAt: atLuanda(date) };
    });
  }
  return body;
}
