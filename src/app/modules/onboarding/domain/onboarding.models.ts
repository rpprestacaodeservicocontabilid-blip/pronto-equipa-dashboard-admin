export const APPLICATION_STATUSES = [
  'DRAFT', 'IN_PROGRESS', 'PENDING_REVIEW', 'ADDITIONAL_INFO', 'APPROVED',
  'REJECTED', 'CANCELLED', 'PROVISIONING', 'FAILED', 'AWAITING_PAYMENT', 'COMPLETED',
] as const;
export const MODES = ['SELF_SERVICE', 'ADMIN_ASSISTED', 'SALES_ASSISTED', 'MIGRATION', 'ENTERPRISE', 'INVITATION'] as const;
export type OnboardingMode = typeof MODES[number];
export type RequirementMode = 'companyVerificationModes' | 'organizationRequiredModes';
export type ApplicationTab = 'summary' | 'company' | 'documents' | 'subscription' | 'configuration' | 'provisioning' | 'invitations' | 'imports' | 'history';

export interface ProvisioningStep {
  step: string;
  status: 'PENDING' | 'RUNNING' | 'FAILED' | 'COMPLETED';
  attempts: number | null;
  updatedAt: string | null;
}

export interface CompanyInput {
  name: string;
  taxId: string;
  email: string;
  address: string;
  phone?: string;
}

export interface Application {
  id: string;
  ownerId: number;
  assigneeId: number | null;
  companyId: number | null;
  companyName?: string;
  taxId?: string;
  mode: string;
  source?: string;
  status: string;
  version: number;
  duplicateCount: number;
  createdAt: string;
  updatedAt: string;
  recoverable: boolean;
  stalled: boolean;
}

export type ResourceKind = 'DOCUMENT' | 'INVITATION' | 'IMPORT';
export type ImportKind = 'EMPLOYEES' | 'CONTRACTS' | 'SALARIES';
export interface Resource {
  id: string;
  applicationId: string;
  companyName?: string;
  kind: ResourceKind;
  status: string;
  createdAt: string;
  updatedAt: string;
  fileName?: string;
  sizeBytes?: number;
  mimeType?: string;
  reviewedBy?: number;
  reason?: string;
  reviewedAt?: string;
  email?: string;
  expiresAt?: number;
  issuedBy?: number;
  importKind?: ImportKind;
  total?: number;
  succeeded?: number;
  errors?: { row: number; reason: string }[];
}

export interface OnboardingEvent {
  id: string;
  applicationId: string;
  createdAt: string;
  type: string;
  actor?: number;
  reason?: string;
  decision?: string;
  status?: string;
  step?: string;
  companyId?: number;
  assigneeId?: number;
}

export interface Workspace {
  application: Application;
  company?: CompanyInput;
  companyVerification?: { decision: string; actor: number; reason: string; reviewedAt: string };
  organization?: { departments: string[]; costCenters: string[] };
  payroll?: { currency: string; payDay: number; legalRuleSetId: string; effectiveFrom: string; componentCount: number };
  plan?: { planVersionId: string; interval: string; trialDays: number };
  subscriptionStatus: string | null;
  approvalBlockers?: string[];
  activationBlockers?: string[];
  provisioning?: ProvisioningStep[];
  workflowVersion?: number;
  requiredDocuments: number;
  termsVersion?: string;
  termsAcceptedAt?: string;
  approvedBy?: number;
  decisionReason?: string;
  canInvite: boolean;
  canVerifyCompany?: boolean;
  canRemind: boolean;
  canClose: boolean;
  duplicates: Application[];
  registered: { id: number; name: string }[];
  resources: Resource[];
  events: OnboardingEvent[];
}

export interface Count { label: string; count: number }
export interface Overview {
  total: number;
  completed: number;
  pending: number;
  stalled: number;
  failed: number;
  awaitingPayment: number;
  cancelled: number;
  documents: number;
  importFailures: number;
  importBatches: number;
  meanDays: number | null;
  status: Count[];
  modes: Count[];
  daily: Count[];
  assignees: Count[];
  plans: { label: string; total: number; completed: number }[];
  recent: Application[];
}

export interface Page<T> { items: T[]; total: number; page: number; limit: number }
export interface OnboardingPolicy {
  version: number;
  requiredDocuments: number;
  invitationHours: number;
  inactivityDays: number;
  companyVerificationModes?: OnboardingMode[];
  organizationRequiredModes?: OnboardingMode[];
}
export interface PolicyResponse {
  current: OnboardingPolicy;
  history: { id: string; version: number; actorId: number; reason: string; createdAt: string }[];
  administrativeRole: string;
}

export function label(value?: string | null) {
  if (!value) return '—';
  const labels: Record<string, string> = {
    DRAFT: $localize`:@@onboarding-status-draft:Draft`,
    IN_PROGRESS: $localize`:@@onboarding-status-in-progress:In progress`,
    PENDING_REVIEW: $localize`:@@onboarding-status-pending-review:Pending review`,
    ADDITIONAL_INFO: $localize`:@@onboarding-status-additional-info:Information requested`,
    APPROVED: $localize`:@@onboarding-status-approved:Approved`,
    REJECTED: $localize`:@@onboarding-status-rejected:Rejected`,
    CANCELLED: $localize`:@@onboarding-status-cancelled:Cancelled`,
    PROVISIONING: $localize`:@@onboarding-status-provisioning:Provisioning`,
    FAILED: $localize`:@@onboarding-status-failed:Provisioning failed`,
    AWAITING_PAYMENT: $localize`:@@onboarding-status-awaiting-payment:Awaiting payment`,
    COMPLETED: $localize`:@@onboarding-status-completed:Completed`,
    CLEAN: $localize`:@@onboarding-status-clean:Ready for review`,
    VALIDATED: $localize`:@@onboarding-status-validated:Validated`,
    UPLOADING: $localize`:@@onboarding-status-uploading:Uploading`,
    QUARANTINED: $localize`:@@onboarding-status-quarantined:Quarantined`,
    PENDING: $localize`:@@onboarding-status-pending:Pending`,
    ACCEPTED: $localize`:@@onboarding-status-accepted:Accepted`,
    EXPIRED: $localize`:@@onboarding-status-expired:Expired`,
    REVOKED: $localize`:@@onboarding-status-revoked:Revoked`,
    QUEUED: $localize`:@@onboarding-status-queued:Queued`,
    PARTIALLY_COMPLETED: $localize`:@@onboarding-status-partially-completed:Partially completed`,
    SELF_SERVICE: $localize`:@@onboarding-mode-self-service:Self-service`,
    ADMIN_ASSISTED: $localize`:@@onboarding-mode-admin-assisted:Administrator-assisted`,
    SALES_ASSISTED: $localize`:@@onboarding-mode-sales-assisted:Sales-assisted`,
    MIGRATION: $localize`:@@onboarding-mode-migration:Migration`,
    ENTERPRISE: $localize`:@@onboarding-mode-enterprise:Enterprise`,
    INVITATION: $localize`:@@onboarding-mode-invitation:Invitation`,
    EMPLOYEES: $localize`:@@onboarding-import-employees:Employees`,
    CONTRACTS: $localize`:@@onboarding-import-contracts:Contracts`,
    SALARIES: $localize`:@@onboarding-import-salaries:Salaries`,
    RUNNING: $localize`:@@onboarding-status-running:Running`,
    daily: $localize`:@@onboarding-grouping-day:Day`,
    weekly: $localize`:@@onboarding-grouping-week:Week`,
    monthly: $localize`:@@onboarding-grouping-month:Month`,
    'onboarding.application.created': $localize`:@@onboarding-event-application-created:Application created`,
    'onboarding.application.submitted': $localize`:@@onboarding-event-application-submitted:Application submitted`,
    'onboarding.application.approved': $localize`:@@onboarding-event-application-approved:Application approved`,
    'onboarding.application.rejected': $localize`:@@onboarding-event-application-rejected:Application rejected`,
    'onboarding.application.completed': $localize`:@@onboarding-event-application-completed:Application completed`,
    'onboarding.application.cancelled': $localize`:@@onboarding-event-application-cancelled:Application cancelled`,
    'onboarding.payment.required': $localize`:@@onboarding-event-payment-required:Payment required`,
  };
  if (labels[value]) return labels[value];
  const content = value.replace(/^onboarding\./, '').replaceAll(/[_.-]/g, ' ').toLowerCase();
  return content[0]?.toUpperCase() + content.slice(1);
}

const requirementLabels: Record<string, string> = {
  'representative-accepted-invitation': $localize`:@@onboarding-requirement-accept-invitation:The representative must accept the invitation`,
  'verified-email': $localize`:@@onboarding-requirement-verified-email:The representative must verify their email`,
  company: $localize`:@@onboarding-requirement-company:Company details are required`,
  plan: $localize`:@@onboarding-requirement-plan:A published plan must be selected`,
  'payroll-settings': $localize`:@@onboarding-requirement-payroll:Payroll settings are required`,
  organization: $localize`:@@onboarding-requirement-organization:Add at least one department or cost centre`,
  'published-legal-rules': $localize`:@@onboarding-requirement-legal-rules:Select a published legal rules version`,
  terms: $localize`:@@onboarding-requirement-terms:The representative must accept the terms`,
  'validated-documents': $localize`:@@onboarding-requirement-documents:Validate the required documents`,
  'company-verification': $localize`:@@onboarding-requirement-company-verification:Verify the company details`,
  'independent-approval': $localize`:@@onboarding-requirement-independent-approval:An independent administrator must approve the application`,
  'subscription-payment': $localize`:@@onboarding-requirement-subscription-payment:Wait for confirmation from the subscription service`,
};

export const requirementLabel = (code: string) => requirementLabels[code] ?? label(code);
