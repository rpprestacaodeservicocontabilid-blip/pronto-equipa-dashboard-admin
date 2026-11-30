import { ReceiptStatus, ReceiptType, RECEIPT_TYPES, label } from './payslip-supervision.models';

export interface CompanyPayslipSection {
  path: string; title: string; group: string; grants: string[];
  view: 'directory' | 'issue' | 'batches' | 'templates' | 'policy' | 'summary' | 'portal' | 'link';
  type?: ReceiptType; status?: ReceiptStatus;
}
const read = ['payslips:read', 'payslips:read-sensitive'];
const directory = (path: string, title: string, group: string, filters: Partial<Pick<CompanyPayslipSection, 'type' | 'status'>> = {}): CompanyPayslipSection =>
  ({ path, title, group, grants: read, view: 'directory', ...filters });
export const companyPayslipSections: CompanyPayslipSection[] = [
  { path: 'overview', title: $localize`:@@company-payslips-indicators:Company indicators`, group: $localize`:@@company-payslips-group-operations:Operations`, view: 'summary', grants: ['payslips:reports:read'] },
  directory('register', $localize`:@@company-payslips-register:Payslip register`, $localize`:@@company-payslips-group-operations:Operations`),
  { path: 'issue', title: $localize`:@@company-payslips-individual-issuance:Individual issuance`, group: $localize`:@@company-payslips-group-operations:Operations`, view: 'issue', grants: [...read, 'payslips:generate'] },
  { path: 'batches', title: $localize`:@@company-payslips-batch-issuance:Batch issuance`, group: $localize`:@@company-payslips-group-operations:Operations`, view: 'batches', grants: ['payslips:read'] },
  directory('publication', $localize`:@@company-payslips-ready-for-publication:Ready for publication`, $localize`:@@company-payslips-group-operations:Operations`, { status: 'VALIDATED' }),
  ...RECEIPT_TYPES.map(type => directory(type.toLowerCase().replaceAll('_', '-'), label(type), $localize`:@@company-payslips-group-receipt-types:Receipt types`, { type })),
  directory('archive', $localize`:@@company-payslips-document-archive:Document archive`, $localize`:@@company-payslips-group-operations:Operations`, { status: 'ARCHIVED' }),
  { path: 'templates', title: $localize`:@@company-payslips-document-templates:Document templates`, group: $localize`:@@company-payslips-group-configuration:Configuration`, view: 'templates', grants: ['payslips:read'] },
  { path: 'policies', title: $localize`:@@company-payslips-company-policy:Company policy`, group: $localize`:@@company-payslips-group-configuration:Configuration`, view: 'policy', grants: ['payslips:policies:manage'] },
  { path: 'employee-link', title: $localize`:@@company-payslips-employee-portal-access:Employee portal access`, group: $localize`:@@company-payslips-group-configuration:Configuration`, view: 'link', grants: ['payslips:employees:link'] },
  { path: 'my-payslips', title: $localize`:@@company-payslips-my-published-payslips:My published payslips`, group: $localize`:@@company-payslips-group-employee-portal:Employee portal`, view: 'portal', grants: ['payslips:self:read'] },
];
export function hasPayslipGrants(permissions: readonly string[], ...required: string[]) {
  return required.every(grant => permissions.includes(grant));
}
