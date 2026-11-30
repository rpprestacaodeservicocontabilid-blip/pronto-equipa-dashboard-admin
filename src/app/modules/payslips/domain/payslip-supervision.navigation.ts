import { ReceiptStatus, ReceiptType } from './payslip-supervision.models';

export interface PayslipSection {
  path: string;
  group: string;
  title: string;
  view: 'overview' | 'volume' | 'batches' | 'publication' | 'distribution' | 'portal' | 'integrity' | 'templates' | 'policies' | 'reports' | 'audit';
  type?: ReceiptType;
  status?: ReceiptStatus;
  failures?: boolean;
}

export const PAYSLIP_SECTIONS: PayslipSection[] = [
  { path: 'overview', group: $localize`:@@payslips-group-supervision:Supervision`, title: $localize`:@@payslips-overview:Overview`, view: 'overview' },
  { path: 'issuance', group: $localize`:@@payslips-group-supervision:Supervision`, title: $localize`:@@payslips-issuance-activity:Issuance activity`, view: 'volume' },
  { path: 'batches', group: $localize`:@@payslips-group-supervision:Supervision`, title: $localize`:@@payslips-batch-issuance:Batch issuance`, view: 'batches' },
  { path: 'failures', group: $localize`:@@payslips-group-supervision:Supervision`, title: $localize`:@@payslips-failed-batches:Failed batches`, view: 'batches', failures: true },
  { path: 'monthly', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-monthly-payslips:Monthly payslips`, view: 'volume', type: 'REGULAR' },
  { path: 'off-cycle', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-off-cycle-payslips:Off-cycle payslips`, view: 'volume', type: 'OFF_CYCLE' },
  { path: 'supplementary', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-supplementary-payslips:Supplementary payslips`, view: 'volume', type: 'SUPPLEMENTARY' },
  { path: 'retroactive', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-retroactive-payslips:Retroactive payslips`, view: 'volume', type: 'RETROACTIVE' },
  { path: 'corrections', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-corrections:Corrections`, view: 'volume', type: 'CORRECTION' },
  { path: 'termination', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-termination-payslips:Termination payslips`, view: 'volume', type: 'TERMINATION' },
  { path: 'copies', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-duplicate-copies:Duplicate copies`, view: 'volume', type: 'DUPLICATE_COPY' },
  { path: 'archive', group: $localize`:@@payslips-group-receipt-types:Receipt types and archive`, title: $localize`:@@payslips-archive:Archive`, view: 'volume', status: 'ARCHIVED' },
  { path: 'publication', group: $localize`:@@payslips-group-publication:Publication and delivery`, title: $localize`:@@payslips-publication:Publication`, view: 'publication' },
  { path: 'distribution', group: $localize`:@@payslips-group-publication:Publication and delivery`, title: $localize`:@@payslips-distribution:Distribution`, view: 'distribution' },
  { path: 'portal', group: $localize`:@@payslips-group-publication:Publication and delivery`, title: $localize`:@@payslips-employee-portal-activity:Employee portal activity`, view: 'portal' },
  { path: 'integrity', group: $localize`:@@payslips-group-governance:Governance`, title: $localize`:@@payslips-document-integrity:Document integrity`, view: 'integrity' },
  { path: 'templates', group: $localize`:@@payslips-group-governance:Governance`, title: $localize`:@@payslips-template-versions:Template versions`, view: 'templates' },
  { path: 'policies', group: $localize`:@@payslips-group-governance:Governance`, title: $localize`:@@payslips-company-policies:Company policies`, view: 'policies' },
  { path: 'reports', group: $localize`:@@payslips-group-governance:Governance`, title: $localize`:@@payslips-reports:Reports`, view: 'reports' },
  { path: 'audit', group: $localize`:@@payslips-group-governance:Governance`, title: $localize`:@@payslips-audit-activity:Audit activity`, view: 'audit' },
];
