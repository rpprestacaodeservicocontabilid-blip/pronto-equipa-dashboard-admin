export const subscriptionSections = [
  { path: 'overview', title: $localize`:@@subscriptions-overview:Subscriptions overview`, group: $localize`:@@subscriptions-group-overview:Overview`, view: 'report' },
  { path: 'plans', title: $localize`:@@subscriptions-commercial-plans-and-versions:Commercial plans and versions`, group: $localize`:@@subscriptions-group-catalogue:Catalogue`, view: 'plans' },
  { path: 'features', title: $localize`:@@subscriptions-feature-catalogue:Feature catalogue`, group: $localize`:@@subscriptions-group-catalogue:Catalogue`, view: 'features' },
  { path: 'limits', title: $localize`:@@subscriptions-plan-limits-and-prices:Plan limits and prices`, group: $localize`:@@subscriptions-group-catalogue:Catalogue`, view: 'plans' },
  { path: 'directory', title: $localize`:@@subscriptions-all-subscriptions:All subscriptions`, group: $localize`:@@subscriptions-group-subscriptions:Subscriptions`, view: 'subscriptions' },
  { path: 'active', title: $localize`:@@subscriptions-active-subscriptions:Active subscriptions`, group: $localize`:@@subscriptions-group-subscriptions:Subscriptions`, view: 'subscriptions', status: 'ACTIVE' },
  { path: 'trials', title: $localize`:@@subscriptions-trial-periods:Trial periods`, group: $localize`:@@subscriptions-group-subscriptions:Subscriptions`, view: 'subscriptions', status: 'TRIALING' },
  { path: 'pending-payment', title: $localize`:@@subscriptions-pending-payment:Pending payment`, group: $localize`:@@subscriptions-group-subscriptions:Subscriptions`, view: 'subscriptions', status: 'PENDING_PAYMENT' },
  { path: 'cancelled', title: $localize`:@@subscriptions-cancelled-subscriptions:Cancelled subscriptions`, group: $localize`:@@subscriptions-group-subscriptions:Subscriptions`, view: 'subscriptions', status: 'CANCELLED' },
  { path: 'changes', title: $localize`:@@subscriptions-plan-changes:Plan changes`, group: $localize`:@@subscriptions-group-operations:Operations`, view: 'records', resource: 'changes' },
  { path: 'renewals', title: $localize`:@@subscriptions-renewals-and-billing-periods:Renewals and billing periods`, group: $localize`:@@subscriptions-group-operations:Operations`, view: 'records', resource: 'periods' },
  { path: 'usage', title: $localize`:@@subscriptions-usage-and-quotas:Usage and quotas`, group: $localize`:@@subscriptions-group-operations:Operations`, view: 'records', resource: 'usage' },
  { path: 'overrides', title: $localize`:@@subscriptions-commercial-exceptions:Commercial exceptions`, group: $localize`:@@subscriptions-group-operations:Operations`, view: 'records', resource: 'overrides' },
  { path: 'grace', title: $localize`:@@subscriptions-grace-periods:Grace periods`, group: $localize`:@@subscriptions-group-access-restrictions:Access restrictions`, view: 'subscriptions', status: 'GRACE_PERIOD' },
  { path: 'suspended', title: $localize`:@@subscriptions-suspended-subscriptions:Suspended subscriptions`, group: $localize`:@@subscriptions-group-access-restrictions:Access restrictions`, view: 'subscriptions', status: 'SUSPENDED' },
  { path: 'alerts', title: $localize`:@@subscriptions-subscription-alerts:Subscription alerts`, group: $localize`:@@subscriptions-group-oversight:Oversight`, view: 'records', resource: 'alerts' },
  { path: 'history', title: $localize`:@@subscriptions-subscription-history:Subscription history`, group: $localize`:@@subscriptions-group-oversight:Oversight`, view: 'records', resource: 'history' },
  { path: 'reports', title: $localize`:@@subscriptions-commercial-reports:Commercial reports`, group: $localize`:@@subscriptions-group-oversight:Oversight`, view: 'report' },
  { path: 'policies', title: $localize`:@@subscriptions-commercial-policies:Commercial policies`, group: $localize`:@@subscriptions-group-settings:Settings`, view: 'policy' },
] as const;

export interface SubscriptionSection {
  path: string; title: string; group: string; view: string; status?: string; resource?: string;
}
