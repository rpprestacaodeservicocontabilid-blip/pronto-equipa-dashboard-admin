import { supportLabel } from './support.models';

export interface SupportField {
  key: string;
  label: string;
  kind?: 'textarea' | 'number' | 'choice' | 'list';
  required?: boolean;
  min?: number;
  max?: number;
  choices?: ReadonlyArray<{ value: string | number; label: string }>;
  initial?: string | number | null;
}
export interface SupportAction {
  title: string;
  path: string;
  grant: string;
  method?: 'POST' | 'PATCH';
  fields: readonly SupportField[];
  constants?: Record<string, unknown>;
  explanation?: string;
  idempotent?: boolean;
}

export const choices = (values: readonly string[]) => values.map(value => ({
  value, label: supportLabel(value),
}));
export const text = (key: string, label: string, min = 2, max = 200): SupportField =>
  ({ key, label, required: min > 0, min, max });
export const area = (key: string, label: string, min = 3, max = 4000): SupportField =>
  ({ ...text(key, label, min, max), kind: 'textarea' });
export const select = (key: string, label: string, values: readonly string[], initial?: string): SupportField =>
  ({ key, label, kind: 'choice', choices: choices(values), required: true, initial });

const named: readonly SupportField[] = [text('code', $localize`:@@support-code:Code`, 2, 80), text('name', $localize`:@@support-name:Name`, 2, 150), area('description', $localize`:@@support-description:Description`, 0, 1000)];
const article: readonly SupportField[] = [
  text('title', $localize`:@@support-title:Title`, 3), area('content', $localize`:@@support-article-content:Article content`, 10, 30000),
  select('visibility', $localize`:@@support-visibility:Visibility`, ['PUBLIC', 'TENANT', 'INTERNAL'], 'TENANT'), text('category', $localize`:@@support-category:Category`, 0, 80),
];
const agentStatuses = ['AVAILABLE', 'BUSY', 'OFFLINE'];
const number = (key: string, label: string, min: number, max: number, initial?: number): SupportField =>
  ({ key, label, kind: 'number', min, max, initial, required: true });

export const directoryCreate: Record<string, Omit<SupportAction, 'path'>> = {
  queues: { title: $localize`:@@support-create-queue:Create queue`, grant: 'queues:manage', fields: named },
  teams: { title: $localize`:@@support-create-team:Create team`, grant: 'teams:manage', fields: named },
  categories: { title: $localize`:@@support-create-category:Create category`, grant: 'queues:manage', fields: named },
  agents: { title: $localize`:@@support-register-agent:Register agent`, grant: 'agents:manage', fields: [
    number('userId', $localize`:@@support-platform-user-id:Platform user ID`, 1, 2147483647), text('name', $localize`:@@support-name:Name`, 2, 150),
    select('status', $localize`:@@support-availability:Availability`, agentStatuses, 'AVAILABLE'),
  ] },
  macros: { title: $localize`:@@support-create-quick-reply:Create quick reply`, grant: 'macros:manage', fields: [...named.slice(0, 2), area('content', $localize`:@@support-reply:Reply`, 1, 12000)] },
  automations: { title: $localize`:@@support-register-automation:Register automation`, grant: 'automations:manage', fields: named, explanation: $localize`:@@support-register-the-automation-definition-for-review:Register the automation definition for review.` },
  incidents: { title: $localize`:@@support-open-incident:Open incident`, grant: 'incidents:create', fields: [
    text('title', $localize`:@@support-title:Title`, 3), select('severity', $localize`:@@support-severity:Severity`, ['MINOR', 'MODERATE', 'MAJOR', 'CRITICAL'], 'MAJOR'),
    { key: 'affectedServices', label: $localize`:@@support-affected-services-separated-by-commas:Affected services, separated by commas`, kind: 'list', required: true, max: 600 },
    area('description', $localize`:@@support-description:Description`, 10, 12000),
  ] },
  'knowledge/articles': { title: $localize`:@@support-create-article-draft:Create article draft`, grant: 'knowledge:create',
    fields: [text('slug', $localize`:@@support-slug-lower-case-and-hyphens:Slug (lower case and hyphens)`, 3, 120), ...article] },
  'sla/policies': { title: $localize`:@@support-publish-sla-policy-version:Publish SLA policy version`, grant: 'sla:manage', fields: [
    text('code', $localize`:@@support-policy-code-uppercase:Policy code (uppercase)`, 2, 60), number('firstResponseHours', $localize`:@@support-first-response-hours:First response hours`, 1, 1000, 24),
    number('resolutionHours', $localize`:@@support-resolution-hours:Resolution hours`, 1, 5000, 120), number('businessStartHour', $localize`:@@support-business-day-starts-utc:Business day starts (UTC)`, 0, 23, 9),
    number('businessEndHour', $localize`:@@support-business-day-ends-utc:Business day ends (UTC)`, 1, 24, 17),
    { key: 'holidays', label: $localize`:@@support-holidays-separated-by-commas-yyyy-mm-dd:Holidays, separated by commas (YYYY-MM-DD)`, kind: 'list', max: 1200 },
  ] },
};

export function directoryActions(endpoint: string, row: { id: string; status: string; [key: string]: unknown }): SupportAction[] {
  const path = endpoint + '/' + encodeURIComponent(row.id);
  switch (endpoint) {
    case 'incidents': return [{ title: $localize`:@@support-update-incident:Update incident`, grant: 'incidents:manage', method: 'PATCH', path,
      fields: [select('status', $localize`:@@support-status:Status`, ['OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED'], row.status),
        area('message', $localize`:@@support-update:Update`, 1), area('cause', $localize`:@@support-cause:Cause`, 0), area('resolution', $localize`:@@support-resolution:Resolution`, 0)] }];
    case 'knowledge/articles': return [
      { title: $localize`:@@support-edit-article:Edit article`, grant: 'knowledge:update', method: 'PATCH', path,
        fields: article.map(field => ({ ...field, initial: typeof row[field.key] === 'string' ? String(row[field.key]) : null })) },
      ...(row.status === 'DRAFT' ? [{ title: $localize`:@@support-publish-article:Publish article`, grant: 'knowledge:publish', path: path + '/publish', fields: [],
        explanation: $localize`:@@support-publish-this-version-with-its-configured-visibility:Publish this version with its configured visibility.` }] : []),
    ];
    case 'agents': return [{ title: $localize`:@@support-change-availability:Change availability`, grant: 'agents:manage', method: 'PATCH', path: path + '/status',
      fields: [select('status', $localize`:@@support-availability:Availability`, agentStatuses, row.status)] }];
    case 'escalations': return row.status === 'ACTIVE' ? [{ title: $localize`:@@support-complete-escalation:Complete escalation`, grant: 'escalations:manage', path: path + '/complete',
      fields: [area('resolution', $localize`:@@support-outcome:Outcome`)] }] : [];
    default: return [];
  }
}
