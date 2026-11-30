export const RECEIPT_TYPES = ['REGULAR', 'OFF_CYCLE', 'SUPPLEMENTARY', 'RETROACTIVE', 'CORRECTION', 'TERMINATION', 'DUPLICATE_COPY'] as const;
export const RECEIPT_STATUSES = ['PENDING', 'GENERATING', 'GENERATED', 'VALIDATED', 'PUBLISHED', 'SUPERSEDED', 'GENERATION_FAILED', 'PUBLICATION_FAILED', 'ARCHIVED'] as const;
export const BATCH_STATUSES = ['PENDING', 'STARTED', 'COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED'] as const;
export type ReceiptType = typeof RECEIPT_TYPES[number];
export type ReceiptStatus = typeof RECEIPT_STATUSES[number];
export type DateGrouping = 'month' | 'day';
export interface Company { id: number; name: string }
export interface DateRange { companyId?: number; from: string; to: string }
export interface VolumeFilter extends DateRange { granularity: DateGrouping; type?: ReceiptType; status?: ReceiptStatus }
export interface Page<T> { items: T[]; page: number; limit: number; total: number }
export interface CompanyPage<T> extends Page<T> { company: Company }
export interface Count { status: string; total: number }
export interface Metric extends Count { category: 'receipts' | 'batches' | 'publication' | 'storage' | 'publications' | 'portal' | 'delivery' | 'integrity' }

export interface Overview {
  range: DateRange;
  companyCount: number;
  generated: number;
  published: number;
  pending: number;
  failed: number;
  archived: number;
  metrics: Metric[];
}

export interface VolumeRow { period: string; type: string; status: string; total: number }
export interface AuditRow { period: string; event: string; total: number }
export interface Batch {
  id: string;
  companyId: number;
  status: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  total: number;
  completed: number;
  failed: number;
}
export interface BatchDetails extends Batch { company: Company; progress: Count[] }

export interface TemplateVersion {
  id: string;
  templateId: string | null;
  version: string | null;
  status: string;
  createdAt: string;
}
export interface Policy {
  id: string;
  version: number;
  status: string;
  createdAt: string;
  retentionDays: number | null;
  allowWorkerDownload: boolean | null;
  notifyWorkerOnPublish: boolean | null;
  requireManualPublication: boolean | null;
}

const labels: Record<string, string> = {
  REGULAR: $localize`:@@payslips-type-regular:Monthly`, OFF_CYCLE: $localize`:@@payslips-type-off-cycle:Off-cycle`,
  SUPPLEMENTARY: $localize`:@@payslips-type-supplementary:Supplementary`, RETROACTIVE: $localize`:@@payslips-type-retroactive:Retroactive`,
  CORRECTION: $localize`:@@payslips-type-correction:Correction`, TERMINATION: $localize`:@@payslips-type-termination:Termination`,
  DUPLICATE_COPY: $localize`:@@payslips-type-duplicate-copy:Duplicate copy`, OTHER: $localize`:@@payslips-label-other:Other`,
  PENDING: $localize`:@@payslips-status-pending:Pending`, GENERATING: $localize`:@@payslips-status-generating:Generating`,
  GENERATED: $localize`:@@payslips-status-generated:Generated`, VALIDATED: $localize`:@@payslips-status-validated:Validated`,
  PUBLISHED: $localize`:@@payslips-status-published:Published`, SUPERSEDED: $localize`:@@payslips-status-superseded:Superseded`,
  GENERATION_FAILED: $localize`:@@payslips-status-generation-failed:Generation failed`,
  PUBLICATION_FAILED: $localize`:@@payslips-status-publication-failed:Publication failed`,
  ARCHIVED: $localize`:@@payslips-status-archived:Archived`, DRAFT: $localize`:@@payslips-status-draft:Draft`,
  STARTED: $localize`:@@payslips-status-started:In progress`,
  PARTIALLY_COMPLETED: $localize`:@@payslips-status-partially-completed:Completed with issues`,
  COMPLETED: $localize`:@@payslips-status-completed:Completed`, FAILED: $localize`:@@payslips-status-failed:Failed`,
  ACTIVE: $localize`:@@payslips-status-active:Active`, INACTIVE: $localize`:@@payslips-status-inactive:Inactive`,
  STORED: $localize`:@@payslips-integrity-stored:Stored`, MATCH: $localize`:@@payslips-integrity-match:Hash matched`,
  MISMATCH: $localize`:@@payslips-integrity-mismatch:Hash mismatch`, AVAILABLE: $localize`:@@payslips-status-available:Available`,
  'payslips.payslip.generated': $localize`:@@company-payslips-event-generated:Payslip generated`,
  'access.VIEW': $localize`:@@payslips-event-access-view:Employee portal view`,
  'access.DOWNLOAD': $localize`:@@payslips-event-access-download:File downloaded`,
  'access.PRINT': $localize`:@@payslips-event-access-print:File printed`,
  'access.PREVIEW': $localize`:@@payslips-event-access-preview:File previewed`,
  'access.VERIFY': $localize`:@@payslips-event-access-verify:Integrity checked`,
};
export function label(value: string) {
  const words = value.replace(/^payslips\./, '').replace(/[_.-]/g, ' ').toLowerCase();
  return labels[value] ?? labels[value.toUpperCase()] ?? words.charAt(0).toUpperCase() + words.slice(1);
}

export function currentRange(): DateRange {
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const now = Date.now() + 3600000;
  return { from: day(now - 29 * 86400000), to: day(now) };
}
