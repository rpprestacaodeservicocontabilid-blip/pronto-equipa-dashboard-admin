import { ApplicationTab, ResourceKind, ImportKind } from './onboarding.models';

type ApplicationFlag = 'nif' | 'duplicates' | 'stalled' | 'company' | 'recoverable' | 'assisted';
export interface OnboardingSection {
  path: string;
  title: string;
  group: string;
  kind: 'overview' | 'applications' | 'resources' | 'events' | 'reports' | 'settings';
  statuses?: string;
  flag?: ApplicationFlag;
  resource?: ResourceKind;
  importKind?: ImportKind;
  tab?: ApplicationTab;
}

export const ONBOARDING_SECTIONS: OnboardingSection[] = [
  { path: 'overview', title: $localize`:@@onboarding-overview:Overview`, group: $localize`:@@onboarding-group-start:Start`, kind: 'overview' },
  { path: 'applications', title: $localize`:@@onboarding-all-applications:All applications`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications' },
  { path: 'new', title: $localize`:@@onboarding-new-applications:New applications`, group: $localize`:@@onboarding-group-pre-registrations:Pre-registrations`, kind: 'applications', statuses: 'DRAFT' },
  { path: 'in-progress', title: $localize`:@@onboarding-in-progress:In progress`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications', statuses: 'IN_PROGRESS' },
  { path: 'pending-review', title: $localize`:@@onboarding-pending-review:Pending review`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications', statuses: 'PENDING_REVIEW' },
  { path: 'information-requested', title: $localize`:@@onboarding-information-requested:Information requested`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications', statuses: 'ADDITIONAL_INFO' },
  { path: 'completed', title: $localize`:@@onboarding-completed:Completed`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications', statuses: 'COMPLETED' },
  { path: 'closed', title: $localize`:@@onboarding-rejected-cancelled:Rejected and cancelled`, group: $localize`:@@onboarding-group-applications:Applications`, kind: 'applications', statuses: 'REJECTED,CANCELLED' },
  { path: 'stalled', title: $localize`:@@onboarding-inactive-applications:Inactive applications`, group: $localize`:@@onboarding-group-pre-registrations:Pre-registrations`, kind: 'applications', flag: 'stalled' },
  { path: 'company-data', title: $localize`:@@onboarding-company-details:Company details`, group: $localize`:@@onboarding-group-company-verification:Company verification`, kind: 'applications', flag: 'nif' },
  { path: 'documents', title: $localize`:@@onboarding-submitted-documents:Submitted documents`, group: $localize`:@@onboarding-group-company-verification:Company verification`, kind: 'resources', resource: 'DOCUMENT' },
  { path: 'tax-verification', title: $localize`:@@onboarding-tax-id-checks:Tax ID checks`, group: $localize`:@@onboarding-group-company-verification:Company verification`, kind: 'applications', flag: 'nif' },
  { path: 'duplicates', title: $localize`:@@onboarding-possible-duplicates:Possible duplicates`, group: $localize`:@@onboarding-group-company-verification:Company verification`, kind: 'applications', flag: 'duplicates' },
  { path: 'approvals', title: $localize`:@@onboarding-review-queue:Review queue`, group: $localize`:@@onboarding-group-approvals:Approvals`, kind: 'applications', statuses: 'PENDING_REVIEW' },
  { path: 'approved', title: $localize`:@@onboarding-approved:Approved`, group: $localize`:@@onboarding-group-approvals:Approvals`, kind: 'applications', statuses: 'APPROVED,PROVISIONING,FAILED,AWAITING_PAYMENT,COMPLETED' },
  { path: 'rejected', title: $localize`:@@onboarding-rejected:Rejected`, group: $localize`:@@onboarding-group-approvals:Approvals`, kind: 'applications', statuses: 'REJECTED' },
  { path: 'assisted', title: $localize`:@@onboarding-assisted-applications:Assisted applications`, group: $localize`:@@onboarding-group-assisted:Assisted onboarding`, kind: 'applications', flag: 'assisted' },
  { path: 'invitations', title: $localize`:@@onboarding-all-invitations:All invitations`, group: $localize`:@@onboarding-group-invitations:Invitations`, kind: 'resources', resource: 'INVITATION' },
  { path: 'pending-invitations', title: $localize`:@@onboarding-pending-invitations:Pending invitations`, group: $localize`:@@onboarding-group-invitations:Invitations`, kind: 'resources', resource: 'INVITATION', statuses: 'PENDING' },
  { path: 'accepted-invitations', title: $localize`:@@onboarding-accepted-invitations:Accepted invitations`, group: $localize`:@@onboarding-group-invitations:Invitations`, kind: 'resources', resource: 'INVITATION', statuses: 'ACCEPTED' },
  { path: 'expired-invitations', title: $localize`:@@onboarding-expired-invitations:Expired invitations`, group: $localize`:@@onboarding-group-invitations:Invitations`, kind: 'resources', resource: 'INVITATION', statuses: 'EXPIRED' },
  { path: 'pending-provisioning', title: $localize`:@@onboarding-pending-activation:Pending activation`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', statuses: 'APPROVED' },
  { path: 'environments', title: $localize`:@@onboarding-company-environments:Company environments`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', flag: 'company' },
  { path: 'provisioning', title: $localize`:@@onboarding-running-tasks:Running tasks`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', statuses: 'PROVISIONING' },
  { path: 'awaiting-payment', title: $localize`:@@onboarding-awaiting-payment:Awaiting payment`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', statuses: 'AWAITING_PAYMENT' },
  { path: 'failures', title: $localize`:@@onboarding-failed-tasks:Failed tasks`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', statuses: 'FAILED' },
  { path: 'recovery', title: $localize`:@@onboarding-task-recovery:Task recovery`, group: $localize`:@@onboarding-group-provisioning:Provisioning`, kind: 'applications', flag: 'recoverable' },
  { path: 'initial-setup', title: $localize`:@@onboarding-initial-setup-progress:Initial setup progress`, group: $localize`:@@onboarding-group-initial-setup:Initial setup`, kind: 'applications', statuses: 'IN_PROGRESS,ADDITIONAL_INFO,PENDING_REVIEW', tab: 'configuration' },
  { path: 'imports', title: $localize`:@@onboarding-import-batches:Import batches`, group: $localize`:@@onboarding-group-imports:Imports`, kind: 'resources', resource: 'IMPORT' },
  { path: 'employee-imports', title: $localize`:@@onboarding-employee-imports:Employee imports`, group: $localize`:@@onboarding-group-imports:Imports`, kind: 'resources', resource: 'IMPORT', importKind: 'EMPLOYEES' },
  { path: 'contract-imports', title: $localize`:@@onboarding-contract-imports:Contract imports`, group: $localize`:@@onboarding-group-imports:Imports`, kind: 'resources', resource: 'IMPORT', importKind: 'CONTRACTS' },
  { path: 'salary-imports', title: $localize`:@@onboarding-salary-imports:Salary imports`, group: $localize`:@@onboarding-group-imports:Imports`, kind: 'resources', resource: 'IMPORT', importKind: 'SALARIES' },
  { path: 'import-errors', title: $localize`:@@onboarding-import-errors:Import errors`, group: $localize`:@@onboarding-group-imports:Imports`, kind: 'resources', resource: 'IMPORT', statuses: 'PARTIALLY_COMPLETED' },
  { path: 'communications', title: $localize`:@@onboarding-communications:Communications`, group: $localize`:@@onboarding-group-oversight:Oversight`, kind: 'events' },
  { path: 'reports', title: $localize`:@@onboarding-reports:Reports`, group: $localize`:@@onboarding-group-oversight:Oversight`, kind: 'reports' },
  { path: 'audit', title: $localize`:@@onboarding-audit-history:Audit history`, group: $localize`:@@onboarding-group-oversight:Oversight`, kind: 'events' },
  { path: 'settings', title: $localize`:@@onboarding-workflow-policies:Workflow policies`, group: $localize`:@@onboarding-group-initial-setup:Initial setup`, kind: 'settings' },
];
