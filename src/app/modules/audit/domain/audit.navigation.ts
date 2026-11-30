import { AuditFilters } from './audit.models';

export const AUDIT_READ = 'audit:records:read-platform';
export const auditGrant = (code: string) => 'platform:audit:' + code;

export interface AuditSection {
  path: string;
  title: string;
  group: string;
  view: 'dashboard' | 'records' | 'managed' | 'metrics';
  endpoint: string;
  permission: string;
  preset?: AuditFilters;
  company?: boolean;
  lookup?: 'actor' | 'resource' | 'correlation';
  columns?: ReadonlyArray<{ key: string; label: string }>;
}

const records = (path: string, title: string, group: string, preset?: AuditFilters): AuditSection =>
  ({ path, title, group, view: 'records', endpoint: 'records', permission: AUDIT_READ, preset });
const report = (path: string, title: string, endpoint: string): AuditSection =>
  ({ path, title, group: $localize`:@@audit-reports:Reports`, view: 'dashboard', endpoint, permission: auditGrant('reports:read') });
const managed = (path: string, title: string, group: string, endpoint: string, read: string, columns: Record<string, string>): AuditSection =>
  ({ path, title, group, view: 'managed', endpoint, permission: auditGrant(read), columns: Object.entries(columns).map(([key, label]) => ({ key, label })) });

export const AUDIT_SECTIONS: readonly AuditSection[] = [
  { path: 'overview', title: $localize`:@@audit-overview:Overview`, group: $localize`:@@audit-overview:Overview`, view: 'dashboard', endpoint: 'dashboard', permission: AUDIT_READ },
  managed('alerts', $localize`:@@audit-alerts:Alerts`, $localize`:@@audit-overview:Overview`, 'admin/alerts', 'alerts:read', { type: $localize`:@@audit-type:Type`, severity: $localize`:@@audit-severity:Severity`, count: $localize`:@@audit-occurrences:Occurrences` }),
  records('records', $localize`:@@audit-all-records:All records`, $localize`:@@audit-audit-records:Audit records`),
  records('critical', $localize`:@@audit-critical-records:Critical records`, $localize`:@@audit-audit-records:Audit records`, { severity: 'CRITICAL' }),
  records('administration', $localize`:@@audit-administrative-activity:Administrative activity`, $localize`:@@audit-administrative-activity:Administrative activity`, { category: 'ADMINISTRATION' }),
  { ...records('actors', $localize`:@@audit-actor-activity:Actor activity`, $localize`:@@audit-administrative-activity:Administrative activity`), permission: auditGrant('actors:activity'), lookup: 'actor' },
  { ...records('resources', $localize`:@@audit-resource-history:Resource history`, $localize`:@@audit-audit-records:Audit records`), permission: auditGrant('resources:history'), lookup: 'resource' },
  { ...records('correlations', $localize`:@@audit-correlation-trail:Correlation trail`, $localize`:@@audit-audit-records:Audit records`), permission: auditGrant('correlations:read'), lookup: 'correlation' },
  records('security', $localize`:@@audit-authentication-and-sessions:Authentication and sessions`, $localize`:@@audit-security:Security`, { category: 'SECURITY' }),
  records('denied', $localize`:@@audit-denied-access:Denied access`, $localize`:@@audit-security:Security`, { outcome: 'DENIED' }),
  { ...records('companies', $localize`:@@audit-company-activity:Company activity`, $localize`:@@audit-companies:Companies`), company: true },
  records('financial', $localize`:@@audit-billing-and-payments:Billing and payments`, $localize`:@@audit-financial-operations:Financial operations`, { category: 'FINANCIAL' }),
  records('payroll', $localize`:@@audit-payroll-operations:Payroll operations`, $localize`:@@audit-payroll:Payroll`, { category: 'PAYROLL' }),
  records('documents', $localize`:@@audit-document-activity:Document activity`, $localize`:@@audit-documents:Documents`, { category: 'DOCUMENT' }),
  records('permissions', $localize`:@@audit-roles-and-privileges:Roles and privileges`, $localize`:@@audit-permissions:Permissions`, { category: 'AUTHORIZATION' }),
  records('integrations', $localize`:@@audit-technical-activity:Technical activity`, $localize`:@@audit-integrations:Integrations`, { category: 'INTEGRATION' }),
  managed('outbox', $localize`:@@audit-delivery-queue:Delivery queue`, $localize`:@@audit-integrations:Integrations`, 'admin/outbox', 'administration:read', { eventType: $localize`:@@audit-event:Event`, attempts: $localize`:@@audit-attempts:Attempts` }),
  managed('investigations', $localize`:@@audit-investigations:Investigations`, $localize`:@@audit-incidents:Incidents`, 'investigations', 'investigations:read', { title: $localize`:@@audit-title:Title`, openedBy: $localize`:@@audit-opened-by:Opened by` }),
  managed('evidence', $localize`:@@audit-evidence-packages:Evidence packages`, $localize`:@@audit-evidence:Evidence`, 'evidence-packages', 'evidence:read', { checksum: $localize`:@@audit-checksum:Checksum`, investigationId: $localize`:@@audit-investigation:Investigation`, byteLength: $localize`:@@audit-size-bytes:Size (bytes)` }),
  managed('exports', $localize`:@@audit-export-requests:Export requests`, $localize`:@@audit-evidence:Evidence`, 'exports', 'exports:read', { requesterId: $localize`:@@audit-requested-by:Requested by`, approverId: $localize`:@@audit-decided-by:Decided by`, hasMore: $localize`:@@audit-more-matching-records:More matching records` }),
  report('activity-report', $localize`:@@audit-activity-report:Activity report`, 'reports/activity'),
  report('security-report', $localize`:@@audit-security-report:Security report`, 'reports/security'),
  report('financial-report', $localize`:@@audit-financial-report:Financial report`, 'reports/financial'),
  report('payroll-report', $localize`:@@audit-payroll-report:Payroll report`, 'reports/payroll'),
  report('access-report', $localize`:@@audit-access-report:Access report`, 'reports/access'),
  report('permissions-report', $localize`:@@audit-permissions-report:Permissions report`, 'reports/permissions'),
  records('compliance', $localize`:@@audit-compliance-activity:Compliance activity`, $localize`:@@audit-reports:Reports`, { category: 'COMPLIANCE' }),
  managed('retention', $localize`:@@audit-retention-policies:Retention policies`, $localize`:@@audit-retention:Retention`, 'admin/retention', 'retention:read', { category: $localize`:@@audit-category:Category`, days: $localize`:@@audit-days:Days`, version: $localize`:@@audit-version:Version`, automatic: $localize`:@@audit-automatic:Automatic` }),
  managed('archive', $localize`:@@audit-archive-executions:Archive executions`, $localize`:@@audit-retention:Retention`, 'admin/retention/executions', 'retention:read', { policyId: $localize`:@@audit-policy:Policy`, archived: $localize`:@@audit-archived:Archived`, held: $localize`:@@audit-protected:Protected`, cutoff: $localize`:@@audit-cutoff:Cutoff` }),
  managed('holds', $localize`:@@audit-legal-holds:Legal holds`, $localize`:@@audit-retention:Retention`, 'admin/legal-holds', 'legal-holds:read', { resourceType: $localize`:@@audit-resource-type:Resource type`, resourceId: $localize`:@@audit-resource:Resource`, wholeScope: $localize`:@@audit-entire-scope:Entire scope` }),
  managed('integrity', $localize`:@@audit-verification-runs:Verification runs`, $localize`:@@audit-integrity:Integrity`, 'admin/integrity', 'integrity:read', { assurance: $localize`:@@audit-assurance:Assurance`, checked: $localize`:@@audit-records-checked:Records checked`, throughSequence: $localize`:@@audit-sequence:Sequence` }),
  managed('checkpoints', $localize`:@@audit-signed-checkpoints:Signed checkpoints`, $localize`:@@audit-integrity:Integrity`, 'admin/integrity/checkpoints', 'integrity:read', { sequence: $localize`:@@audit-sequence:Sequence`, recordHash: $localize`:@@audit-hash:Hash` }),
  managed('failures', $localize`:@@audit-ingestion-failures:Ingestion failures`, $localize`:@@audit-integrity:Integrity`, 'admin/ingestion-failures', 'administration:read', { eventId: $localize`:@@audit-event:Event`, attempts: $localize`:@@audit-attempts:Attempts`, sourceId: $localize`:@@audit-source:Source`, errorType: $localize`:@@audit-error:Error` }),
  managed('reconciliation', $localize`:@@audit-reconciliation:Reconciliation`, $localize`:@@audit-integrity:Integrity`, 'admin/reconciliation', 'administration:read', { scanned: $localize`:@@audit-scanned:Scanned`, ingested: $localize`:@@audit-ingested:Ingested`, duplicates: $localize`:@@audit-duplicates:Duplicates`, failed: $localize`:@@audit-failed:Failed` }),
  { path: 'metrics', title: $localize`:@@audit-operational-metrics:Operational metrics`, group: $localize`:@@audit-integrity:Integrity`, view: 'metrics', endpoint: 'admin/metrics', permission: auditGrant('administration:read') },
  managed('policies', $localize`:@@audit-audit-policies:Audit policies`, $localize`:@@audit-settings:Settings`, 'admin/policies', 'policies:read', { code: $localize`:@@audit-code:Code`, eventType: $localize`:@@audit-event-type:Event type`, severity: $localize`:@@audit-severity:Severity`, sensitive: $localize`:@@audit-sensitive:Sensitive`, version: $localize`:@@audit-version:Version` }),
  managed('alert-rules', $localize`:@@audit-alert-rules:Alert rules`, $localize`:@@audit-settings:Settings`, 'admin/alert-rules', 'alerts:read', { code: $localize`:@@audit-code:Code`, eventType: $localize`:@@audit-event-type:Event type`, threshold: $localize`:@@audit-threshold:Threshold`, windowMinutes: $localize`:@@audit-window-min:Window (min)` }),
];

export function canOpenAudit(grants: readonly string[]) {
  return AUDIT_SECTIONS.some(section => grants.includes(section.permission));
}
