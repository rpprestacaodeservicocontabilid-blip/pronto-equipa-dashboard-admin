export const notificationGrant = (key: string) => 'platform:notifications:' + key;
export const NOTIFICATIONS_ACCESS = notificationGrant('access');
export interface NotificationsSection {
  path: string;
  title: string;
  group: string;
  endpoint: string;
  permission: string;
  view: 'list' | 'report' | 'providers' | 'settings' | 'policy';
  status?: string;
  platformOnly?: boolean;
  columns?: ReadonlyArray<{ key: string; title: string }>;
}
const list = (path: string, title: string, group: string, endpoint: string, permission: string,
  columns: Record<string, string>, status?: string): NotificationsSection =>
  ({ path, title, group, endpoint, permission, view: 'list', status, columns: Object.entries(columns).map(([key, title]) => ({ key, title })) });
const messages = { category: $localize`:@@notifications-category:Category`, templateCode: $localize`:@@notifications-template:Template`, channels: $localize`:@@notifications-channels:Channels`, recipientCount: $localize`:@@notifications-recipients:Recipients`, scheduledAt: $localize`:@@notifications-scheduled:Scheduled` };
const deliveries = { channel: $localize`:@@notifications-channel:Channel`, messageId: $localize`:@@notifications-notification:Notification`, attempts: $localize`:@@notifications-attempts:Attempts`, scheduledAt: $localize`:@@notifications-scheduled:Scheduled` };
export const NOTIFICATION_SECTIONS: readonly NotificationsSection[] = [
  { path: 'overview', title: $localize`:@@notifications-notifications-overview:Notifications overview`, group: $localize`:@@notifications-overview:Overview`, endpoint: 'dashboard', permission: 'reports:read', view: 'report' },
  list('messages', $localize`:@@notifications-all-notifications:All notifications`, $localize`:@@notifications-notifications:Notifications`, 'messages', 'campaigns:read', messages),
  list('pending', $localize`:@@notifications-pending-notifications:Pending notifications`, $localize`:@@notifications-notifications:Notifications`, 'messages', 'campaigns:read', messages, 'PENDING'),
  list('processed', $localize`:@@notifications-processed-notifications:Processed notifications`, $localize`:@@notifications-notifications:Notifications`, 'messages', 'campaigns:read', messages, 'COMPLETED'),
  list('incomplete', $localize`:@@notifications-partially-completed-notifications:Partially completed notifications`, $localize`:@@notifications-notifications:Notifications`, 'messages', 'campaigns:read', messages, 'PARTIALLY_COMPLETED'),
  list('campaigns', $localize`:@@notifications-campaigns:Campaigns`, $localize`:@@notifications-campaigns:Campaigns`, 'campaigns', 'campaigns:read', messages),
  list('templates', $localize`:@@notifications-message-templates:Message templates`, $localize`:@@notifications-templates:Templates`, 'templates', 'templates:read', { code: $localize`:@@notifications-code:Code`, category: $localize`:@@notifications-category:Category`, subject: $localize`:@@notifications-subject:Subject`, version: $localize`:@@notifications-version:Version` }),
  { path: 'channels', title: $localize`:@@notifications-channel-availability:Channel availability`, group: $localize`:@@notifications-channels:Channels`, endpoint: 'providers', permission: 'providers:read', view: 'providers', platformOnly: true },
  { path: 'providers', title: $localize`:@@notifications-delivery-providers:Delivery providers`, group: $localize`:@@notifications-channels:Channels`, endpoint: 'providers', permission: 'providers:read', view: 'providers', platformOnly: true },
  list('rules', $localize`:@@notifications-automatic-rules:Automatic rules`, $localize`:@@notifications-rules:Rules`, 'rules', 'rules:read', { code: $localize`:@@notifications-code:Code`, eventType: $localize`:@@notifications-event:Event`, template: $localize`:@@notifications-template:Template`, category: $localize`:@@notifications-category:Category`, channels: $localize`:@@notifications-channels:Channels` }),
  list('scheduled', $localize`:@@notifications-scheduled-sends:Scheduled sends`, $localize`:@@notifications-scheduling:Scheduling`, 'messages', 'campaigns:read', messages, 'SCHEDULED'),
  list('cancelled', $localize`:@@notifications-cancelled-sends:Cancelled sends`, $localize`:@@notifications-scheduling:Scheduling`, 'messages', 'campaigns:read', messages, 'CANCELLED'),
  list('deliveries', $localize`:@@notifications-all-deliveries:All deliveries`, $localize`:@@notifications-deliveries:Deliveries`, 'deliveries', 'deliveries:read', deliveries),
  list('failures', $localize`:@@notifications-permanent-failures:Permanent failures`, $localize`:@@notifications-deliveries:Deliveries`, 'deliveries', 'deliveries:read', deliveries, 'FAILED_PERMANENT'),
  list('unknown', $localize`:@@notifications-unconfirmed-deliveries:Unconfirmed deliveries`, $localize`:@@notifications-deliveries:Deliveries`, 'deliveries', 'deliveries:read', deliveries, 'UNKNOWN'),
  { path: 'policies', title: $localize`:@@notifications-category-and-mandatory-policy:Category and mandatory policy`, group: $localize`:@@notifications-preferences:Preferences`, endpoint: 'preferences-policy', permission: 'templates:read', view: 'policy' },
  list('quotas', $localize`:@@notifications-daily-quotas:Daily quotas`, $localize`:@@notifications-quotas:Quotas`, 'quotas', 'quotas:read', { period: $localize`:@@notifications-period-utc:Period (UTC)`, used: $localize`:@@notifications-consumed-units:Consumed units` }),
  { path: 'reports', title: $localize`:@@notifications-delivery-reports:Delivery reports`, group: $localize`:@@notifications-reports:Reports`, endpoint: 'reports', permission: 'reports:read', view: 'report' },
  list('audit', $localize`:@@notifications-notification-audit:Notification audit`, $localize`:@@notifications-audit:Audit`, 'audit', 'audit:read', { action: $localize`:@@notifications-action:Action`, actor: $localize`:@@notifications-actor:Actor`, id: $localize`:@@notifications-reference:Reference` }),
  { path: 'settings', title: $localize`:@@notifications-retention-and-defaults:Retention and defaults`, group: $localize`:@@notifications-settings:Settings`, endpoint: 'settings', permission: 'providers:read', view: 'settings', platformOnly: true },
];
