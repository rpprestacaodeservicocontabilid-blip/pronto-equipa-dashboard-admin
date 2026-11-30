export const OPERATIONS_SECTIONS = [
  { path: 'overview', title: $localize`:@@platform-operations-overview:Overview`, endpoint: 'overview' },
  { path: 'services', title: $localize`:@@platform-operations-service-health:Service health`, endpoint: 'overview' },
  { path: 'infrastructure', title: $localize`:@@platform-operations-api-process:API process`, endpoint: 'overview' },
  { path: 'queues', title: $localize`:@@platform-operations-queue-counts:Queues and job counts`, endpoint: 'queues' },
  { path: 'workers', title: $localize`:@@platform-operations-local-workers:Local workers`, endpoint: 'queues' },
  { path: 'scheduled-jobs', title: $localize`:@@platform-operations-scheduled-jobs:Scheduled jobs`, endpoint: 'scheduled-jobs' },
] as const;

export type OperationsSection = (typeof OPERATIONS_SECTIONS)[number];
