export type IntegrationSource = 'PAYMENTS' | 'NOTIFICATIONS' | 'AI';
export interface IntegrationSection {
  path: string;
  title: string;
  source?: IntegrationSource;
  ownerPath?: string;
  ownerGrant?: string;
}
export const INTEGRATION_SECTIONS: readonly IntegrationSection[] = [
  { path: 'overview', title: $localize`:@@integrations-overview:Overview` },
  { path: 'catalogue', title: $localize`:@@integrations-provider-catalogue:Provider catalogue` },
  { path: 'payment-providers', title: $localize`:@@integrations-salary-payment-providers:Salary payment providers`, source: 'PAYMENTS', ownerPath: '/payments/providers',
    ownerGrant: 'payments.platform.integrations.read' },
  { path: 'delivery-channels', title: $localize`:@@integrations-notification-channels:Notification channels`, source: 'NOTIFICATIONS', ownerPath: '/notifications/providers',
    ownerGrant: 'platform:notifications:providers:read' },
  { path: 'ai-providers', title: $localize`:@@integrations-ai-providers:AI providers`, source: 'AI', ownerPath: '/ai-assistant/providers' },
];
