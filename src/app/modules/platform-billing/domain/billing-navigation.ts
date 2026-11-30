import { BillingFilters, BillingKind } from './billing.models';

export interface BillingSection {
  path: string;
  title: string;
  group: string;
  kind?: BillingKind;
  preset?: BillingFilters;
}

export const BILLING_SECTIONS: readonly BillingSection[] = [
  { path: 'overview', title: $localize`:@@platform-billing-financial-overview:Financial overview`, group: '' },
  { path: 'accounts', title: $localize`:@@platform-billing-customers-and-balances:Customers and balances`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing` },
  { path: 'invoices', title: $localize`:@@platform-billing-invoices:Invoices`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'INVOICE' },
  { path: 'drafts', title: $localize`:@@platform-billing-invoice-drafts:Invoice drafts`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'INVOICE', preset: { status: 'DRAFT' } },
  { path: 'schedules', title: $localize`:@@platform-billing-billing-schedules:Billing schedules`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'SCHEDULE' },
  { path: 'cycles', title: $localize`:@@platform-billing-recurring-invoices:Recurring invoices`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'INVOICE', preset: { recurring: true } },
  { path: 'events', title: $localize`:@@platform-billing-processing-events:Processing events`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'OUTBOX' },
  { path: 'failed-events', title: $localize`:@@platform-billing-failed-processing-events:Failed processing events`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'OUTBOX', preset: { status: 'DEAD' } },
  { path: 'receipts', title: $localize`:@@platform-billing-receipts-and-documents:Receipts and documents`, group: $localize`:@@platform-billing-customers-and-billing:Customers and billing`, kind: 'RECEIPT' },
  { path: 'payments', title: $localize`:@@platform-billing-payments-received:Payments received`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'PAYMENT' },
  { path: 'pending-payments', title: $localize`:@@platform-billing-pending-confirmation:Pending confirmation`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'PAYMENT', preset: { status: 'PENDING' } },
  { path: 'unallocated-payments', title: $localize`:@@platform-billing-unallocated-receipts:Unallocated receipts`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'PAYMENT', preset: { unallocated: true } },
  { path: 'allocations', title: $localize`:@@platform-billing-payment-allocations:Payment allocations`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'PAYMENT_ALLOCATION' },
  { path: 'collections', title: $localize`:@@platform-billing-overdue-invoices:Overdue invoices`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'INVOICE', preset: { overdue: true } },
  { path: 'ageing', title: $localize`:@@platform-billing-receivables-ageing:Receivables ageing`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts` },
  { path: 'refunds', title: $localize`:@@platform-billing-refunds:Refunds`, group: $localize`:@@platform-billing-collections-and-receipts:Collections and receipts`, kind: 'REFUND' },
  { path: 'credit-notes', title: $localize`:@@platform-billing-credit-notes:Credit notes`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'CREDIT_NOTE' },
  { path: 'debit-notes', title: $localize`:@@platform-billing-debit-notes:Debit notes`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'INVOICE', preset: { debit: true } },
  { path: 'statements', title: $localize`:@@platform-billing-bank-statements:Bank statements`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'STATEMENT' },
  { path: 'bank-entries', title: $localize`:@@platform-billing-bank-entries:Bank entries`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'BANK_ENTRY' },
  { path: 'unmatched-entries', title: $localize`:@@platform-billing-unmatched-bank-entries:Unmatched bank entries`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'BANK_ENTRY', preset: { status: 'UNMATCHED' } },
  { path: 'disputed-entries', title: $localize`:@@platform-billing-bank-discrepancies:Bank discrepancies`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'BANK_ENTRY', preset: { status: 'DISPUTED' } },
  { path: 'reconciliation', title: $localize`:@@platform-billing-reconciliation:Reconciliation`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'RECONCILIATION' },
  { path: 'reversed-reconciliations', title: $localize`:@@platform-billing-reversed-reconciliations:Reversed reconciliations`, group: $localize`:@@platform-billing-financial-control:Financial control`, kind: 'RECONCILIATION', preset: { status: 'REVERSED' } },
  { path: 'providers', title: $localize`:@@platform-billing-banks-and-providers:Banks and providers`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting` },
  { path: 'tax-rules', title: $localize`:@@platform-billing-taxes-and-rates:Taxes and rates`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting`, kind: 'TAX_RULE' },
  { path: 'series', title: $localize`:@@platform-billing-document-series:Document series`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting`, kind: 'SERIES' },
  { path: 'billing-accounts', title: $localize`:@@platform-billing-billing-details:Billing details`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting`, kind: 'ACCOUNT' },
  { path: 'account-history', title: $localize`:@@platform-billing-billing-account-history:Billing account history`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting`, kind: 'ACCOUNT_HISTORY' },
  { path: 'reports', title: $localize`:@@platform-billing-financial-reports:Financial reports`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting` },
  { path: 'audit', title: $localize`:@@platform-billing-financial-audit:Financial audit`, group: $localize`:@@platform-billing-configuration-and-reporting:Configuration and reporting`, kind: 'AUDIT' },
];

const recordGrant: Record<BillingKind, string> = {
  ACCOUNT: 'accounts:read', ACCOUNT_HISTORY: 'accounts:read', INVOICE: 'invoices:read',
  PAYMENT: 'payments:read', PAYMENT_ALLOCATION: 'payments:read', RECEIPT: 'receipts:read',
  CREDIT_NOTE: 'credit-notes:read', REFUND: 'refunds:read', SCHEDULE: 'schedules:read',
  OUTBOX: 'schedules:read', STATEMENT: 'reconciliation:read', BANK_ENTRY: 'reconciliation:read',
  RECONCILIATION: 'reconciliation:read', TAX_RULE: 'tax-rules:read', SERIES: 'document-series:read', AUDIT: 'audit:read',
};

export const canUseBilling = (permission: string, grants: readonly string[], platformAdmin: boolean) =>
  platformAdmin || grants.includes('platform-billing:' + permission);

export function canReadBilling(section: BillingSection, grants: readonly string[], platformAdmin: boolean) {
  const permission = section.preset?.overdue ? 'collections:read' :
    section.kind ? recordGrant[section.kind] : section.path === 'accounts' ? 'accounts:read' : 'reports:read';
  return canUseBilling(permission, grants, platformAdmin);
}

export const firstBillingSection = (grants: readonly string[], platformAdmin: boolean) =>
  BILLING_SECTIONS.find(section => canReadBilling(section, grants, platformAdmin));
