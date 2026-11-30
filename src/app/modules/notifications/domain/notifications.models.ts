export const notificationChannels = ['IN_APP', 'EMAIL', 'SMS'] as const;
export type NotificationChannel = typeof notificationChannels[number];
export type InboxFilter = '' | 'UNREAD' | 'READ' | 'ARCHIVED';
export const notificationCategories = [
  'SYSTEM', 'SECURITY', 'ONBOARDING', 'EMPLOYEE', 'CONTRACT', 'LEAVE', 'ATTENDANCE', 'LOAN',
  'PAYROLL', 'PAYSLIP', 'PAYMENT', 'SUBSCRIPTION', 'BILLING', 'DOCUMENT', 'SUPPORT', 'APPROVAL',
  'REMINDER', 'ANNOUNCEMENT',
] as const;
export const manualCategories = ['SYSTEM', 'ANNOUNCEMENT', 'REMINDER'] as const;
const notificationsLabels: Readonly<Record<string, string>> = {
  ACCEPTED: $localize`:@@notifications-label-accepted:Accepted`,
  ACTIVE: $localize`:@@notifications-label-active:Active`,
  ANNOUNCEMENT: $localize`:@@notifications-label-announcement:Announcement`,
  APPROVAL: $localize`:@@notifications-label-approval:Approval`,
  ARCHIVED: $localize`:@@notifications-label-archived:Archived`,
  ATTENDANCE: $localize`:@@notifications-label-attendance:Attendance`,
  BILLING: $localize`:@@notifications-label-billing:Billing`,
  CAMPAIGN: $localize`:@@notifications-label-campaign:Campaign`,
  CANCELLED: $localize`:@@notifications-label-cancelled:Cancelled`,
  COMPLETED: $localize`:@@notifications-label-completed:Completed`,
  CONTRACT: $localize`:@@notifications-label-contract:Contract`,
  DELIVERED: $localize`:@@notifications-label-delivered:Delivered`,
  DELIVERY: $localize`:@@notifications-label-delivery:Delivery`,
  DISABLED: $localize`:@@notifications-label-disabled:Disabled`,
  DOCUMENT: $localize`:@@notifications-label-document:Document`,
  DRAFT: $localize`:@@notifications-label-draft:Draft`,
  EMAIL: $localize`:@@notifications-label-email:Email`,
  EMPLOYEE: $localize`:@@notifications-label-employee:Employee`,
  FAILED: $localize`:@@notifications-label-failed:Failed`,
  FAILED_PERMANENT: $localize`:@@notifications-label-failed-permanent:Permanent failure`,
  FAILED_RETRYABLE: $localize`:@@notifications-label-failed-retryable:Retryable failure`,
  IN_APP: $localize`:@@notifications-label-in-app:In app`,
  LEAVE: $localize`:@@notifications-label-leave:Leave`,
  LOAN: $localize`:@@notifications-label-loan:Loan`,
  MESSAGE: $localize`:@@notifications-label-message:Message`,
  ONBOARDING: $localize`:@@notifications-label-onboarding:Onboarding`,
  PARTIALLY_COMPLETED: $localize`:@@notifications-label-partially-completed:Partially completed`,
  PAYMENT: $localize`:@@notifications-label-payment:Payment`,
  PAYROLL: $localize`:@@notifications-label-payroll:Payroll`,
  PAYSLIP: $localize`:@@notifications-label-payslip:Payslip`,
  PENDING: $localize`:@@notifications-label-pending:Pending`,
  PUBLISHED: $localize`:@@notifications-label-published:Published`,
  QUEUED: $localize`:@@notifications-label-queued:Queued`,
  READ: $localize`:@@notifications-label-read:Read`,
  REJECTED: $localize`:@@notifications-label-rejected:Rejected`,
  REMINDER: $localize`:@@notifications-label-reminder:Reminder`,
  RETRYING: $localize`:@@notifications-label-retrying:Retrying`,
  RULE: $localize`:@@notifications-label-rule:Rule`,
  SCHEDULED: $localize`:@@notifications-label-scheduled:Scheduled`,
  SECURITY: $localize`:@@notifications-label-security:Security`,
  SENT: $localize`:@@notifications-label-sent:Sent`,
  SKIPPED: $localize`:@@notifications-label-skipped:Skipped`,
  SMS: $localize`:@@notifications-label-sms:SMS`,
  SUBSCRIPTION: $localize`:@@notifications-label-subscription:Subscription`,
  SUPPRESSED: $localize`:@@notifications-label-suppressed:Suppressed`,
  SUPPORT: $localize`:@@notifications-label-support:Support`,
  SYSTEM: $localize`:@@notifications-label-system:System`,
  TEMPLATE: $localize`:@@notifications-label-template:Template`,
  UNKNOWN: $localize`:@@notifications-label-unknown:Unknown`,
  UNREAD: $localize`:@@notifications-label-unread:Unread`,
};

export function notificationLabel(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '—';
  const code = value.trim();
  return Object.hasOwn(notificationsLabels, code)
    ? notificationsLabels[code]
    : $localize`:@@notifications-unrecognized-label:Unknown (${code}:CODE:)`;
}

export interface NotificationCompany { id: number; name: string }
export interface NotificationPage<T> { items: T[]; page: number; limit: number; total: number }
export interface NotificationRecord {
  id: string;
  status: string;
  kind: string;
  createdAt: string;
  updatedAt: string;
  period?: string;
  data: Record<string, unknown>;
}
export interface InboxItem {
  id: string;
  createdAt: string;
  data: { subject: string; body: string; category?: string; readState: Exclude<InboxFilter, ''>; readAt?: string };
}
export interface NotificationPreference { category: string; channel: NotificationChannel; enabled: boolean }
export interface NotificationProviderView { channel: NotificationChannel; configured: boolean; recipientsAvailable: boolean }
export interface NotificationReport {
  messages: number;
  totalDeliveries: number;
  byStatus: Record<string, number>;
  byChannel: Record<string, number>;
}
export interface NotificationSettings { retentionDays: number; cleanupEnabled: boolean; dailyQuota: number }
export interface NotificationPolicy { code: string; category: string; mandatory: boolean; version: number }
export interface TemplatePreview { subject: string; bodyText: string; version: number }
export const templateKeys = (...chunks: string[]) => [...new Set(chunks.flatMap(chunk =>
  [...chunk.matchAll(/\{\{([a-zA-Z0-9_.]+)\}\}/g)].map(match => match[1])))];
