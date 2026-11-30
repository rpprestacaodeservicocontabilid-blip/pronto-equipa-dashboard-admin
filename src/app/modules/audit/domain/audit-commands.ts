import { auditCategories, auditOutcomes, auditSeverities } from './audit.models';

export interface AuditField {
  name: string;
  label: string;
  kind: 'text' | 'reason' | 'ids' | 'number' | 'choice' | 'check';
  required?: boolean;
  options?: readonly string[];
  max?: number;
  initial?: string | number | boolean;
}

export interface AuditCommand {
  title: string;
  path: string;
  grant: string;
  explanation?: string;
  fields: readonly AuditField[];
  feedback?: 'verification' | 'reconciliation';
}

const reason: AuditField = { name: 'reason', label: $localize`:@@audit-reason:Reason`, kind: 'reason', required: true, max: 2000 };
const ids: AuditField = { name: 'recordIds', label: $localize`:@@audit-record-ids-one-per-line-or-comma-separated:Record IDs (one per line or comma-separated)`, kind: 'ids', required: true };
const eventType: AuditField = { name: 'eventType', label: $localize`:@@audit-event-type-optional:Event type (optional)`, kind: 'text', max: 200 };
const code: AuditField = { name: 'code', label: $localize`:@@audit-code:Code`, kind: 'text', required: true, max: 200 };

const policy: AuditCommand = {
  title: $localize`:@@audit-publish-policy-version:Publish policy version`, path: 'admin/policies', grant: 'policies:manage',
  fields: [code, eventType, { name: 'severity', label: $localize`:@@audit-severity:Severity`, kind: 'choice', required: true, options: auditSeverities, initial: 'MEDIUM' },
    { name: 'sensitive', label: $localize`:@@audit-classify-matching-events-as-sensitive:Classify matching events as sensitive`, kind: 'check' }, reason],
};
const retention: AuditCommand = {
  title: $localize`:@@audit-publish-retention-policy:Publish retention policy`, path: 'admin/retention', grant: 'retention:manage',
  fields: [
    { name: 'category', label: $localize`:@@audit-category:Category`, kind: 'choice', required: true, options: auditCategories },
    { name: 'days', label: $localize`:@@audit-retention-days:Retention days`, kind: 'number', required: true, max: 365000 },
    { name: 'legalReference', label: $localize`:@@audit-legal-reference:Legal reference`, kind: 'reason', required: true, max: 2000 },
    { name: 'automatic', label: $localize`:@@audit-allow-the-configured-worker-to-run-this-policy-automatically:Allow the configured worker to run this policy automatically`, kind: 'check' }, reason,
  ],
};
const alertRule: AuditCommand = {
  title: $localize`:@@audit-create-alert-rule:Create alert rule`, path: 'admin/alert-rules', grant: 'alerts:manage',
  fields: [
    code, eventType, { name: 'outcome', label: $localize`:@@audit-outcome-optional:Outcome (optional)`, kind: 'choice', options: auditOutcomes },
    { name: 'severity', label: $localize`:@@audit-severity-optional:Severity (optional)`, kind: 'choice', options: auditSeverities },
    { name: 'threshold', label: $localize`:@@audit-number-of-matching-events:Number of matching events`, kind: 'number', required: true, initial: 1, max: 1000 },
    { name: 'windowMinutes', label: $localize`:@@audit-window-in-minutes:Window in minutes`, kind: 'number', required: true, initial: 60, max: 1440 },
  ],
};

export const AUDIT_NEW_COMMANDS: Partial<Record<string, AuditCommand>> = {
  investigations: { title: $localize`:@@audit-open-investigation:Open investigation`, path: 'investigations', grant: 'investigations:create',
    fields: [{ name: 'title', label: $localize`:@@audit-title:Title`, kind: 'text', required: true, max: 200 }, reason] },
  evidence: { title: $localize`:@@audit-create-evidence-package:Create evidence package`, path: 'evidence-packages', grant: 'evidence:create',
    fields: [ids, { name: 'investigationId', label: $localize`:@@audit-open-investigation-id-optional:Open investigation ID (optional)`, kind: 'text', max: 36 }] },
  integrity: { title: $localize`:@@audit-run-integrity-verification:Run integrity verification`, path: 'admin/integrity/verify', grant: 'integrity:verify',
    explanation: $localize`:@@audit-check-the-record-hashes-sequence-and-any-signed-checkpoints-in-this-scope:Check the record hashes, sequence and any signed checkpoints in this scope.`, fields: [], feedback: 'verification' },
  checkpoints: { title: $localize`:@@audit-create-signed-checkpoint:Create signed checkpoint`, path: 'admin/integrity/checkpoints', grant: 'integrity:verify',
    explanation: $localize`:@@audit-sign-a-checkpoint-for-the-current-audit-sequence:Sign a checkpoint for the current audit sequence.`, fields: [] },
  reconciliation: { title: $localize`:@@audit-run-reconciliation:Run reconciliation`, path: 'admin/reconciliation', grant: 'administration:manage',
    explanation: $localize`:@@audit-compare-the-next-batch-of-source-events-with-the-audit-trail:Compare the next batch of source events with the audit trail.`, fields: [], feedback: 'reconciliation' },
  retention,
  holds: { title: $localize`:@@audit-create-legal-hold:Create legal hold`, path: 'admin/legal-holds', grant: 'legal-holds:create',
    fields: [
      { ...ids, required: false }, { name: 'resourceType', label: $localize`:@@audit-resource-type-optional:Resource type (optional)`, kind: 'text', max: 200 },
      { name: 'resourceId', label: $localize`:@@audit-resource-id-optional:Resource ID (optional)`, kind: 'text', max: 200 },
      { name: 'wholeScope', label: $localize`:@@audit-apply-the-hold-to-the-entire-platform-scope:Apply the hold to the entire platform scope`, kind: 'check' }, reason,
    ] },
  policies: policy,
  'alert-rules': alertRule,
};

export function auditRowCommand(title: string, path: string, grant: string, fields: readonly AuditField[] = [], explanation?: string): AuditCommand {
  return { title, path, grant, fields, explanation };
}
export const auditReasons = [reason] as const;
export const auditRecordIds = [ids] as const;
