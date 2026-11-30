export const auditCategories = [
  'ACTIVITY', 'SECURITY', 'ACCESS', 'DATA_CHANGE', 'ADMINISTRATION', 'FINANCIAL', 'PAYROLL',
  'DOCUMENT', 'AUTHORIZATION', 'INTEGRATION', 'AUTOMATION', 'COMPLIANCE', 'EXPORT', 'AI_OPERATION',
] as const;
export const auditSeverities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;
export const auditOutcomes = ['SUCCESS', 'FAILURE', 'DENIED', 'PARTIAL', 'CANCELLED'] as const;
export type AuditCategory = typeof auditCategories[number];
export type AuditSeverity = typeof auditSeverities[number];
export type AuditOutcome = typeof auditOutcomes[number];

export interface AuditFilters {
  module?: string;
  action?: string;
  eventType?: string;
  category?: AuditCategory;
  severity?: AuditSeverity;
  outcome?: AuditOutcome;
  actorId?: string;
  resourceType?: string;
  resourceId?: string;
  correlationId?: string;
  from?: string;
  to?: string;
}

export interface AuditRecord {
  id: string;
  sequence: number;
  module: string;
  action: string;
  eventType: string;
  category: AuditCategory;
  severity: AuditSeverity;
  outcome: AuditOutcome;
  occurredAt: string;
  receivedAt: string;
  actorId: string | null;
  resourceType: string;
  resourceId: string;
  correlationId: string | null;
  policyVersion: number;
  sensitivity: 'STANDARD' | 'SENSITIVE';
  previousHash: string;
  payloadHash: string;
  recordHash: string;
  payload: {
    actor: { actorId?: string; actorType: string };
    reason?: string;
    metadata?: Record<string, unknown>;
    changes?: { field: string; before?: unknown; after?: unknown }[];
  };
}

export interface AuditRecordPage {
  data: AuditRecord[];
  nextCursor: number | null;
  throughSequence: number;
}

export interface AuditDashboard {
  events: number;
  critical: number;
  denied: number;
  failures: number;
  withoutCorrelation: number;
  categories: Record<string, number>;
  asOfSequence: number;
  daily?: Array<{ date: string; events: number }>;
}

export interface AuditObject {
  id: string;
  kind: string;
  key: string;
  status: string;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AuditObjectPage { items: AuditObject[]; total: number }
export interface AuditScope { purpose: string; companyId?: number }
export interface AuditChecks { valid: boolean; checksum?: string; throughSequence?: number; assurance?: string }
export interface AuditMetrics {
  openAlerts: number;
  ingestionLagMs: number;
  retries: number;
  deadLetters: number;
  pendingOutbox: number;
  deadOutbox: number;
  publishedEvents: number;
  pendingExports: number;
  lastCheckpointAt: string | null;
  storage: Record<string, unknown>;
}

const auditLabels: Readonly<Record<string, string>> = {
  ACCESS: $localize`:@@audit-label-access:Access`,
  ACTIVE: $localize`:@@audit-label-active:Active`,
  ACTIVITY: $localize`:@@audit-label-activity:Activity`,
  ADMINISTRATION: $localize`:@@audit-label-administration:Administration`,
  AI_OPERATION: $localize`:@@audit-label-ai-operation:AI operation`,
  ALERT: $localize`:@@audit-label-alert:Alert`,
  AUTHORIZATION: $localize`:@@audit-label-authorization:Authorization`,
  AUTOMATION: $localize`:@@audit-label-automation:Automation`,
  CANCELLED: $localize`:@@audit-label-cancelled:Cancelled`,
  COMPLETED: $localize`:@@audit-label-completed:Completed`,
  COMPLIANCE: $localize`:@@audit-label-compliance:Compliance`,
  CRITICAL: $localize`:@@audit-label-critical:Critical`,
  DATA_CHANGE: $localize`:@@audit-label-data-change:Data change`,
  DEAD: $localize`:@@audit-label-dead:Exhausted`,
  DENIED: $localize`:@@audit-label-denied:Denied`,
  DOCUMENT: $localize`:@@audit-label-document:Document`,
  EVIDENCE: $localize`:@@audit-label-evidence:Evidence`,
  EXPORT: $localize`:@@audit-label-export:Export`,
  FAILED: $localize`:@@audit-label-failed:Failed`,
  FAILURE: $localize`:@@audit-label-failure:Failure`,
  FINANCIAL: $localize`:@@audit-label-financial:Financial`,
  HIGH: $localize`:@@audit-label-high:High`,
  INGESTION_FAILURE: $localize`:@@audit-label-ingestion-failure:Ingestion failure`,
  INTEGRATION: $localize`:@@audit-label-integration:Integration`,
  INVESTIGATION: $localize`:@@audit-label-investigation:Investigation`,
  LEGAL_HOLD: $localize`:@@audit-label-legal-hold:Legal hold`,
  LOW: $localize`:@@audit-label-low:Low`,
  MEDIUM: $localize`:@@audit-label-medium:Medium`,
  OPEN: $localize`:@@audit-label-open:Open`,
  OUTBOX: $localize`:@@audit-label-outbox:Outbox`,
  PARTIAL: $localize`:@@audit-label-partial:Partial`,
  PAYROLL: $localize`:@@audit-label-payroll:Payroll`,
  PENDING_APPROVAL: $localize`:@@audit-label-pending-approval:Pending approval`,
  READY: $localize`:@@audit-label-ready:Ready`,
  REJECTED: $localize`:@@audit-label-rejected:Rejected`,
  RETENTION: $localize`:@@audit-label-retention:Retention`,
  RETRY: $localize`:@@audit-label-retry:Retry`,
  SECURITY: $localize`:@@audit-label-security:Security`,
  SUCCESS: $localize`:@@audit-label-success:Success`,
  VERIFIED: $localize`:@@audit-label-verified:Verified`,
};

export function auditLabel(value: string): string {
  return auditLabels[value] ?? (value.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' '));
}
