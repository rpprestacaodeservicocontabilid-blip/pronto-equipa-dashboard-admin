export const companyPaymentsTitle = () => $localize`:@@company-payments-title:Company payments`;

const groups = {
  Operations: $localize`:@@company-payments-operations:Operations`,
  Transfers: $localize`:@@company-payments-transfers:Transfers`,
  Banking: $localize`:@@company-payments-banking:Banking`,
  Governance: $localize`:@@company-payments-governance:Governance`,
};

export type CompanyPaymentView = 'overview' | 'instructions' | 'batches' | 'orders' | 'transactions'
  | 'returns' | 'bank-accounts' | 'reconciliations' | 'statements' | 'integrations' | 'policies' | 'reports';
export interface CompanyPaymentSection {
  path: string; title: string; group: string; groupKey: string; view: CompanyPaymentView; grants: string[]; status?: string;
}
const read = 'payments:read';
export const companyPaymentSections: CompanyPaymentSection[] = [
  { path: 'overview', title: $localize`:@@company-payments-company-indicators:Company indicators`, group: groups.Operations, groupKey: 'Operations', view: 'overview', grants: ['payments:reports:read'] },
  { path: 'instructions', title: $localize`:@@company-payments-payroll-instructions:Payroll instructions`, group: groups.Operations, groupKey: 'Operations', view: 'instructions', grants: [read] },
  { path: 'batches', title: $localize`:@@company-payments-payment-batches:Payment batches`, group: groups.Operations, groupKey: 'Operations', view: 'batches', grants: [read] },
  { path: 'approvals', title: $localize`:@@company-payments-financial-approvals:Financial approvals`, group: groups.Operations, groupKey: 'Operations', view: 'batches', status: 'SUBMITTED', grants: [read] },
  { path: 'execution', title: $localize`:@@company-payments-approved-batches:Approved batches`, group: groups.Operations, groupKey: 'Operations', view: 'batches', status: 'APPROVED', grants: [read] },
  { path: 'orders', title: $localize`:@@company-payments-payment-orders:Payment orders`, group: groups.Transfers, groupKey: 'Transfers', view: 'orders', grants: ['payments:orders:read'] },
  { path: 'unconfirmed', title: $localize`:@@company-payments-unconfirmed-submissions:Unconfirmed submissions`, group: groups.Transfers, groupKey: 'Transfers', view: 'orders', status: 'SUBMISSION_UNKNOWN', grants: ['payments:orders:read'] },
  { path: 'failed', title: $localize`:@@company-payments-failed-transfers:Failed transfers`, group: groups.Transfers, groupKey: 'Transfers', view: 'orders', status: 'FAILED', grants: ['payments:orders:read'] },
  { path: 'transactions', title: $localize`:@@company-payments-transactions:Transactions`, group: groups.Transfers, groupKey: 'Transfers', view: 'transactions', grants: ['payments:transactions:read'] },
  { path: 'returns', title: $localize`:@@company-payments-returned-payments:Returned payments`, group: groups.Transfers, groupKey: 'Transfers', view: 'returns', grants: ['payments:transactions:read'] },
  { path: 'bank-accounts', title: $localize`:@@company-payments-company-bank-accounts:Company bank accounts`, group: groups.Banking, groupKey: 'Banking', view: 'bank-accounts', grants: ['payments:bank-accounts:read'] },
  { path: 'integrations', title: $localize`:@@company-payments-payment-providers:Payment providers`, group: groups.Banking, groupKey: 'Banking', view: 'integrations', grants: ['payments:providers:read'] },
  { path: 'statements', title: $localize`:@@company-payments-import-bank-statement:Import bank statement`, group: groups.Banking, groupKey: 'Banking', view: 'statements', grants: ['payments:reconciliation:execute', 'payments:bank-accounts:read'] },
  { path: 'reconciliation', title: $localize`:@@company-payments-reconciliation-exceptions:Reconciliation and exceptions`, group: groups.Banking, groupKey: 'Banking', view: 'reconciliations', grants: ['payments:reconciliation:read'] },
  { path: 'policies', title: $localize`:@@company-payments-approval-policy:Approval policy`, group: groups.Governance, groupKey: 'Governance', view: 'policies', grants: ['payments:policies:read'] },
  { path: 'reports', title: $localize`:@@company-payments-payment-reports:Payment reports`, group: groups.Governance, groupKey: 'Governance', view: 'reports', grants: ['payments:reports:read'] },
];
export function companyPaymentAccess(grants: readonly string[], ...required: string[]) {
  return required.every(grant => grants.includes(grant));
}
