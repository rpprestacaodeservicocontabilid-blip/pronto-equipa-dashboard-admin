export const LEAVE_SECTIONS = [
  { path: 'overview', label: $localize`:@@leave-overview:Overview`, grants: ['leave.requests.read', 'leave.reports.read', 'leave.accounts.read', 'leave.planning.read'] },
  { path: 'requests', label: $localize`:@@leave-requests:Requests`, grants: ['leave.requests.read'] },
  { path: 'approvals', label: $localize`:@@leave-approvals:Approvals`, grants: ['leave.requests.read'] },
  { path: 'calendar', label: $localize`:@@leave-calendar:Calendar`, grants: ['leave.requests.read', 'leave.planning.read'] },
  { path: 'balances', label: $localize`:@@leave-balances-and-entitlements:Balances and entitlements`, grants: ['leave.accounts.read'] },
  { path: 'plans', label: $localize`:@@leave-annual-plan:Annual plan`, grants: ['leave.requests.read'] },
  { path: 'conflicts', label: $localize`:@@leave-overlaps-and-conflicts:Overlaps and conflicts`, grants: ['leave.planning.read'] },
  { path: 'history', label: $localize`:@@leave-history:History`, grants: ['leave.requests.read', 'audit:records:read-tenant'] },
  { path: 'reports', label: $localize`:@@leave-reports:Reports`, grants: ['leave.reports.read'] },
];
