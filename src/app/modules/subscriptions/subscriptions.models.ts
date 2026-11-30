export const statuses = ['ACTIVE', 'TRIALING', 'PENDING_PAYMENT', 'GRACE_PERIOD', 'SUSPENDED', 'CANCELLED', 'EXPIRED'];
export const metrics = ['ACTIVE_EMPLOYEES', 'ACTIVE_USERS', 'STORAGE_BYTES', 'PAYROLL_EMPLOYEES_PER_PERIOD', 'DOCUMENT_UPLOAD_BYTES',
  'REPORT_EXPORTS', 'SIMULATION_RUNS', 'API_REQUESTS', 'COMPANIES', 'ORGANIZATIONAL_UNITS'];
export const intervals = ['MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'ANNUAL'];
export const planTypes = ['FREE', 'TRIAL', 'STANDARD', 'PROFESSIONAL', 'ENTERPRISE', 'CUSTOM'];
const translatedLabels: Record<string, string> = {
  ACTIVE: $localize`:@@subscriptions-label-active:Active`, TRIALING: $localize`:@@subscriptions-label-trialing:Trialing`,
  PENDING_PAYMENT: $localize`:@@subscriptions-label-pending-payment:Pending payment`, GRACE_PERIOD: $localize`:@@subscriptions-label-grace-period:Grace period`,
  SUSPENDED: $localize`:@@subscriptions-label-suspended:Suspended`, CANCELLED: $localize`:@@subscriptions-label-cancelled:Cancelled`,
  EXPIRED: $localize`:@@subscriptions-label-expired:Expired`, DRAFT: $localize`:@@subscriptions-label-draft:Draft`,
  ARCHIVED: $localize`:@@subscriptions-label-archived:Archived`,
  PUBLISHED: $localize`:@@subscriptions-label-published:Published`, PENDING: $localize`:@@subscriptions-label-pending:Pending`,
  APPROVED: $localize`:@@subscriptions-label-approved:Approved`, REJECTED: $localize`:@@subscriptions-label-rejected:Rejected`,
  FREE: $localize`:@@subscriptions-label-free:Free`, TRIAL: $localize`:@@subscriptions-label-trial:Trial`,
  STANDARD: $localize`:@@subscriptions-label-standard:Standard`, PROFESSIONAL: $localize`:@@subscriptions-label-professional:Professional`,
  ENTERPRISE: $localize`:@@subscriptions-label-enterprise:Enterprise`, CUSTOM: $localize`:@@subscriptions-label-custom:Custom`,
  MONTHLY: $localize`:@@subscriptions-label-monthly:Monthly`, QUARTERLY: $localize`:@@subscriptions-label-quarterly:Quarterly`,
  SEMIANNUAL: $localize`:@@subscriptions-label-semiannual:Semiannual`, ANNUAL: $localize`:@@subscriptions-label-annual:Annual`,
  ACTIVE_EMPLOYEES: $localize`:@@subscriptions-label-active-employees:Active employees`,
  ACTIVE_USERS: $localize`:@@subscriptions-label-active-users:Active users`, STORAGE_BYTES: $localize`:@@subscriptions-label-storage-bytes:Storage (bytes)`,
  PAYROLL_EMPLOYEES_PER_PERIOD: $localize`:@@subscriptions-label-payroll-employees-per-period:Payroll employees per period`,
  DOCUMENT_UPLOAD_BYTES: $localize`:@@subscriptions-label-document-upload-bytes:Document uploads (bytes)`,
  REPORT_EXPORTS: $localize`:@@subscriptions-label-report-exports:Report exports`, SIMULATION_RUNS: $localize`:@@subscriptions-label-simulation-runs:Simulation runs`,
  API_REQUESTS: $localize`:@@subscriptions-label-api-requests:API requests`, COMPANIES: $localize`:@@subscriptions-label-companies:Companies`,
  ORGANIZATIONAL_UNITS: $localize`:@@subscriptions-label-organizational-units:Organizational units`,
  HARD: $localize`:@@subscriptions-label-hard:Hard limit`, SOFT: $localize`:@@subscriptions-label-soft:Soft limit`,
  OVERAGE: $localize`:@@subscriptions-label-overage:Allow overage`,
  TOTAL_SUBSCRIPTIONS: $localize`:@@subscriptions-report-total-subscriptions:Total subscriptions`,
  ACTIVE_SUBSCRIPTIONS: $localize`:@@subscriptions-report-active-subscriptions:Active subscriptions`,
  TRIALING_SUBSCRIPTIONS: $localize`:@@subscriptions-report-trialing-subscriptions:Trial subscriptions`,
  PENDING_PAYMENT_SUBSCRIPTIONS: $localize`:@@subscriptions-report-pending-payment-subscriptions:Subscriptions pending payment`,
  GRACE_PERIOD_SUBSCRIPTIONS: $localize`:@@subscriptions-report-grace-period-subscriptions:Subscriptions in grace period`,
  SUSPENDED_SUBSCRIPTIONS: $localize`:@@subscriptions-report-suspended-subscriptions:Suspended subscriptions`,
  CANCELLED_SUBSCRIPTIONS: $localize`:@@subscriptions-report-cancelled-subscriptions:Cancelled subscriptions`,
  EXPIRED_SUBSCRIPTIONS: $localize`:@@subscriptions-report-expired-subscriptions:Expired subscriptions`,
  TOTAL_PLANS: $localize`:@@subscriptions-report-total-plans:Total plans`,
  PUBLISHED_PLANS: $localize`:@@subscriptions-report-published-plans:Published plans`,
  DRAFT_PLANS: $localize`:@@subscriptions-report-draft-plans:Draft plans`,
  TOTAL_COMPANIES: $localize`:@@subscriptions-report-total-companies:Total companies`,
  ACTIVE_COMPANIES: $localize`:@@subscriptions-report-active-companies:Active companies`,
  PENDING_CHANGES: $localize`:@@subscriptions-report-pending-changes:Pending changes`,
  PENDING_RENEWALS: $localize`:@@subscriptions-report-pending-renewals:Pending renewals`,
  RENEWALS_DUE: $localize`:@@subscriptions-report-renewals-due:Renewals due`,
  TOTAL_ALERTS: $localize`:@@subscriptions-report-total-alerts:Total alerts`,
  MONTHLY_RECURRING_REVENUE: $localize`:@@subscriptions-report-monthly-recurring-revenue:Monthly recurring revenue`,
  ANNUAL_RECURRING_REVENUE: $localize`:@@subscriptions-report-annual-recurring-revenue:Annual recurring revenue`,
  changes: $localize`:@@subscriptions-label-changes:Changes`, renewals: $localize`:@@subscriptions-label-renewals:Renewals`,
  usage: $localize`:@@subscriptions-label-usage:Usage`, overrides: $localize`:@@subscriptions-label-overrides:Exceptions`,
  alerts: $localize`:@@subscriptions-label-alerts:Alerts`, history: $localize`:@@subscriptions-label-history:History`,
  ENABLED: $localize`:@@subscriptions-label-enabled:Enabled`, DISABLED: $localize`:@@subscriptions-label-disabled:Disabled`,
};
export const label = (value: string) => translatedLabels[value] ?? translatedLabels[value.toUpperCase()]
  ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, first => first.toUpperCase());

export interface Row {
  id: string;
  status: string;
  companyId: number | null;
  createdAt: string;
  [key: string]: unknown;
}
export interface Page { items: Row[]; total: number; page: number; limit: number }
export interface Price { currency: string; interval: string; amount: string; customDays?: number }
export interface Limit { value: string | null; policy: string }
export interface PlanInput {
  code: string; name: string; description?: string; type: string;
  prices: Price[]; features: Record<string, boolean | number | string>; limits: Record<string, Limit>;
}
export type Plan = Row & PlanInput & { currentVersionId?: string; currentVersion?: PlanVersion; versions?: PlanVersion[] };
export type PlanVersion = Row & PlanInput & { version: number };
export interface Policy {
  trialDays: number; graceDays: number; renewalNoticeDays: number; allowOverage: boolean;
  trialEligibleOnce?: boolean; suspensionPolicy?: string;
}
