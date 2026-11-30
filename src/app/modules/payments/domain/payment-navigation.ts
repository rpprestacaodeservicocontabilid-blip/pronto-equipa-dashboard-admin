import { Incident, PaymentView } from './payment.models';

export const PAYMENT_PERMISSIONS = {
  operations: 'payments.platform.read',
  integrations: 'payments.platform.integrations.read',
  reports: 'payments.platform.reports.read',
  audit: 'payments.platform.audit.read',
  policies: 'payments.platform.policies.read',
} as const;

type PermissionGroup = keyof typeof PAYMENT_PERMISSIONS;

export interface PaymentSection {
  path: string;
  view: PaymentView;
  title: string;
  group: string;
  grant?: PermissionGroup;
  incident?: Incident;
  description: string;
}

export const PAYMENT_SECTIONS: readonly PaymentSection[] = [
  { path: 'overview', view: 'overview', title: $localize`:@@payments-overview:Overview`, group: $localize`:@@payments-supervision:Supervision`, grant: 'operations',
    description: $localize`:@@payments-follow-payroll-payments-from-instruction-through-bank-settlement-and-reconc:Follow payroll payments from instruction through bank settlement and reconciliation.` },
  { path: 'company-payments', view: 'instructions', title: $localize`:@@payments-company-payments:Company payments`, group: $localize`:@@payments-supervision:Supervision`, grant: 'operations',
    description: $localize`:@@payments-find-salary-payment-instructions-their-payroll-references-and-recorded-hist:Find salary payment instructions, their payroll references and recorded history.` },
  { path: 'orders', view: 'orders', title: $localize`:@@payments-payment-orders:Payment orders`, group: $localize`:@@payments-supervision:Supervision`, grant: 'operations',
    description: $localize`:@@payments-inspect-orders-sent-to-payment-providers-and-the-outcomes-of-individual-att:Inspect orders sent to payment providers and the outcomes of individual attempts.` },
  { path: 'batches', view: 'batches', title: $localize`:@@payments-payment-batches:Payment batches`, group: $localize`:@@payments-supervision:Supervision`, grant: 'operations',
    description: $localize`:@@payments-track-batch-approval-processing-and-progress-by-transfer-status:Track batch approval, processing and progress by transfer status.` },
  { path: 'transactions', view: 'transactions', title: $localize`:@@payments-bank-transactions:Bank transactions`, group: $localize`:@@payments-supervision:Supervision`, grant: 'operations',
    description: $localize`:@@payments-review-transaction-amounts-masked-bank-references-and-settlement-dates:Review transaction amounts, masked bank references and settlement dates.` },
  { path: 'pending', view: 'orders', title: $localize`:@@payments-pending-payments:Pending payments`, group: $localize`:@@payments-monitoring:Monitoring`, grant: 'operations', incident: 'pending',
    description: $localize`:@@payments-investigate-orders-awaiting-completion-including-submissions-with-an-unknow:Investigate orders awaiting completion, including submissions with an unknown outcome.` },
  { path: 'failed', view: 'orders', title: $localize`:@@payments-failed-payments:Failed payments`, group: $localize`:@@payments-monitoring:Monitoring`, grant: 'operations', incident: 'failed',
    description: $localize`:@@payments-inspect-failed-and-rejected-orders-and-their-recorded-attempt-codes:Inspect failed and rejected orders and their recorded attempt codes.` },
  { path: 'returns', view: 'returns', title: $localize`:@@payments-returns:Returns`, group: $localize`:@@payments-monitoring:Monitoring`, grant: 'operations',
    description: $localize`:@@payments-track-returned-amounts-and-find-the-associated-bank-transactions:Track returned amounts and find the associated bank transactions.` },
  { path: 'reconciliation', view: 'reconciliations', title: $localize`:@@payments-reconciliation:Reconciliation`, group: $localize`:@@payments-monitoring:Monitoring`, grant: 'operations',
    description: $localize`:@@payments-monitor-unmatched-disputed-and-resolved-bank-movements-across-companies:Monitor unmatched, disputed and resolved bank movements across companies.` },
  { path: 'providers', view: 'providers', title: $localize`:@@payments-banks-and-providers:Banks and providers`, group: $localize`:@@payments-banking:Banking`, grant: 'integrations',
    description: $localize`:@@payments-review-installed-payment-adapters-and-their-supported-capabilities:Review installed payment adapters and their supported capabilities.` },
  { path: 'integrations', view: 'integrations', title: $localize`:@@payments-bank-integrations:Bank integrations`, group: $localize`:@@payments-banking:Banking`, grant: 'integrations',
    description: $localize`:@@payments-review-company-configurations-and-their-activation-status:Review company configurations and their activation status.` },
  { path: 'bank-files', view: 'files', title: $localize`:@@payments-bank-files:Bank files`, group: $localize`:@@payments-banking:Banking`, grant: 'integrations',
    description: $localize`:@@payments-monitor-statement-imports-and-their-processing-results:Monitor statement imports and their processing results.` },
  { path: 'policies', view: 'policies', title: $localize`:@@payments-policies-and-approvals:Policies and approvals`, group: $localize`:@@payments-governance:Governance`, grant: 'policies',
    description: $localize`:@@payments-inspect-recorded-company-approval-requirements-and-thresholds:Inspect recorded company approval requirements and thresholds.` },
  { path: 'audit', view: 'audit', title: $localize`:@@payments-financial-audit:Financial audit`, group: $localize`:@@payments-governance:Governance`, grant: 'audit',
    description: $localize`:@@payments-review-recorded-payment-events-by-company-actor-and-operation:Review recorded payment events by company, actor and operation.` },
  { path: 'reports', view: 'reports', title: $localize`:@@payments-reports:Reports`, group: $localize`:@@payments-governance:Governance`, grant: 'reports',
    description: $localize`:@@payments-compare-recorded-volume-by-status-company-or-provider-grouped-by-currency:Compare recorded volume by status, company or provider, grouped by currency.` },
  { path: 'settings', view: 'settings', title: $localize`:@@payments-settings:Settings`, group: $localize`:@@payments-governance:Governance`,
    description: $localize`:@@payments-review-the-platform-payment-permissions-granted-to-your-session:Review the platform payment permissions granted to your session.` },
];

export function canOpenPayments(permissions: readonly string[]): boolean {
  return Object.values(PAYMENT_PERMISSIONS).some(grant => permissions.includes(grant));
}

export function canOpenPaymentSection(section: PaymentSection, permissions: readonly string[]): boolean {
  return section.grant ? permissions.includes(PAYMENT_PERMISSIONS[section.grant]) : canOpenPayments(permissions);
}
