import { TicketQuery } from './support.models';

export const SUPPORT_ACCESS = 'platform:support:access';
export const supportGrant = (code: string) => 'platform:support:' + code;

export interface SupportSection {
  path: string;
  title: string;
  group: string;
  permission: string;
  view: 'dashboard' | 'tickets' | 'directory';
  endpoint: string;
  global?: boolean;
  preset?: TicketQuery;
  columns?: ReadonlyArray<{ key: string; label: string }>;
}
const tickets = (path: string, title: string, group: string, preset?: TicketQuery): SupportSection =>
  ({ path, title, group, view: 'tickets', endpoint: 'tickets', permission: 'tickets:read-team', preset });
const directory = (path: string, title: string, group: string, endpoint: string, permission: string, columns: Record<string, string>, global = false): SupportSection =>
  ({ path, title, group, view: 'directory', endpoint, permission, global, columns: Object.entries(columns).map(([key, label]) => ({ key, label })) });
const incidents = { title: $localize`:@@support-title:Title`, severity: $localize`:@@support-severity:Severity`, affectedServices: $localize`:@@support-affected-services:Affected services` };
const articles = { title: $localize`:@@support-title:Title`, visibility: $localize`:@@support-visibility:Visibility`, category: $localize`:@@support-category:Category`, version: $localize`:@@support-version:Version` };
export const SUPPORT_SECTIONS: readonly SupportSection[] = [
  { path: 'overview', title: $localize`:@@support-support-overview:Support overview`, group: $localize`:@@support-overview:Overview`, permission: 'reports:read', view: 'dashboard', endpoint: 'dashboard' },
  tickets('tickets', $localize`:@@support-all-tickets:All tickets`, $localize`:@@support-tickets:Tickets`),
  tickets('new', $localize`:@@support-new-tickets:New tickets`, $localize`:@@support-tickets:Tickets`, { status: 'OPEN' }),
  tickets('assigned', $localize`:@@support-assigned-and-in-progress:Assigned and in progress`, $localize`:@@support-assignments:Assignments`, { queue: 'assigned' }),
  tickets('pending', $localize`:@@support-pending-tickets:Pending tickets`, $localize`:@@support-tickets:Tickets`, { queue: 'pending' }),
  tickets('resolved', $localize`:@@support-resolved-and-closed:Resolved and closed`, $localize`:@@support-tickets:Tickets`, { queue: 'resolved' }),
  tickets('inbox', $localize`:@@support-active-conversations:Active conversations`, $localize`:@@support-inbox:Inbox`, { queue: 'active' }),
  tickets('complaints', $localize`:@@support-complaints:Complaints`, $localize`:@@support-complaints:Complaints`, { type: 'COMPLAINT' }),
  directory('queues', $localize`:@@support-queues:Queues`, $localize`:@@support-queues:Queues`, 'queues', 'queues:read', { code: $localize`:@@support-code:Code`, name: $localize`:@@support-queue:Queue` }),
  directory('incidents', $localize`:@@support-company-incidents:Company incidents`, $localize`:@@support-incidents:Incidents`, 'incidents', 'incidents:read', incidents),
  directory('global-incidents', $localize`:@@support-global-incidents:Global incidents`, $localize`:@@support-incidents:Incidents`, 'incidents', 'incidents:read', incidents, true),
  directory('escalations', $localize`:@@support-escalations:Escalations`, $localize`:@@support-escalations:Escalations`, 'escalations', 'escalations:manage', { ticketId: $localize`:@@support-ticket:Ticket`, level: $localize`:@@support-level:Level`, reason: $localize`:@@support-reason:Reason` }),
  directory('sla-policies', $localize`:@@support-sla-policy-versions:SLA policy versions`, 'SLA', 'sla/policies', 'sla:read', { code: $localize`:@@support-code:Code`, version: $localize`:@@support-version:Version`, firstResponseHours: $localize`:@@support-response-hours:Response hours`, resolutionHours: $localize`:@@support-resolution-hours:Resolution hours` }),
  { path: 'sla-risk', title: $localize`:@@support-at-risk:At risk`, group: 'SLA', permission: 'sla:read', view: 'tickets', endpoint: 'sla/at-risk' },
  { path: 'sla-breaches', title: $localize`:@@support-breaches:Breaches`, group: 'SLA', permission: 'sla:read', view: 'tickets', endpoint: 'sla/breaches' },
  directory('teams', $localize`:@@support-support-teams:Support teams`, $localize`:@@support-support-team:Support team`, 'teams', 'teams:read', { code: $localize`:@@support-code:Code`, name: $localize`:@@support-team:Team` }),
  directory('agents', $localize`:@@support-agents-and-availability:Agents and availability`, $localize`:@@support-support-team:Support team`, 'agents', 'agents:read', { name: $localize`:@@support-name:Name`, agentUserId: $localize`:@@support-user:User` }),
  directory('knowledge', $localize`:@@support-company-articles:Company articles`, $localize`:@@support-knowledge-base:Knowledge base`, 'knowledge/articles', 'knowledge:read', articles),
  directory('global-knowledge', $localize`:@@support-platform-articles:Platform articles`, $localize`:@@support-knowledge-base:Knowledge base`, 'knowledge/articles', 'knowledge:read', articles, true),
  directory('macros', $localize`:@@support-quick-replies:Quick replies`, $localize`:@@support-quick-replies:Quick replies`, 'macros', 'macros:read', { code: $localize`:@@support-code:Code`, name: $localize`:@@support-name:Name`, content: $localize`:@@support-reply:Reply` }),
  directory('automations', $localize`:@@support-automation-registry:Automation registry`, $localize`:@@support-automations:Automations`, 'automations', 'automations:read', { code: $localize`:@@support-code:Code`, name: $localize`:@@support-name:Name`, description: $localize`:@@support-description:Description` }),
  directory('ratings', $localize`:@@support-ratings-and-comments:Ratings and comments`, $localize`:@@support-ratings:Ratings`, 'ratings', 'surveys:read', { ticketId: $localize`:@@support-ticket:Ticket`, rating: $localize`:@@support-rating:Rating`, comment: $localize`:@@support-comment:Comment` }),
  { path: 'reports', title: $localize`:@@support-operational-reports:Operational reports`, group: $localize`:@@support-reports:Reports`, permission: 'reports:read', view: 'dashboard', endpoint: 'reports' },
  directory('audit', $localize`:@@support-ticket-history:Ticket history`, $localize`:@@support-audit:Audit`, 'audit', 'audit:read', { action: $localize`:@@support-action:Action`, ticketId: $localize`:@@support-ticket:Ticket`, actorId: $localize`:@@support-actor:Actor` }),
  directory('categories', $localize`:@@support-categories:Categories`, $localize`:@@support-settings:Settings`, 'categories', 'queues:read', { code: $localize`:@@support-code:Code`, name: $localize`:@@support-category:Category`, description: $localize`:@@support-description:Description` }),
];
