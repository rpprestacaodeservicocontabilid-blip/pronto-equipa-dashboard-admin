import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, ViewEncapsulation, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api/api-error';
import { ComponentCardComponent } from '../../shared/components/common/component-card/component-card.component';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { OperationsSnapshot, PlatformOperationsApi } from './platform-operations.api';
import { OPERATIONS_SECTIONS, OperationsSection } from './platform-operations.navigation';

const statusLabels: Record<string, string> = {
  up: $localize`:@@platform-operations-status-up:Up`,
  degraded: $localize`:@@platform-operations-status-degraded:Degraded`,
  down: $localize`:@@platform-operations-status-down:Down`,
  ACTIVE: $localize`:@@platform-operations-status-active:Active`,
  PAUSED: $localize`:@@platform-operations-status-paused:Paused`,
  UNAVAILABLE: $localize`:@@platform-operations-status-unavailable:Unavailable`,
  NOT_STARTED: $localize`:@@platform-operations-status-not-started:Not started`,
  RUNNING: $localize`:@@platform-operations-status-running:Running`,
  STOPPED: $localize`:@@platform-operations-status-stopped:Stopped`,
  waiting: $localize`:@@platform-operations-queue-waiting:Waiting`,
  active: $localize`:@@platform-operations-queue-active:Active`,
  delayed: $localize`:@@platform-operations-queue-delayed:Delayed`,
  paused: $localize`:@@platform-operations-queue-paused:Paused`,
  failed: $localize`:@@platform-operations-queue-failed:Failed`,
  completed: $localize`:@@platform-operations-queue-completed:Completed`,
};
const names: Record<string, string> = {
  database: $localize`:@@platform-operations-name-database:Database`,
  redis: 'Redis', rabbitmq: 'RabbitMQ',
  payroll: $localize`:@@platform-operations-name-payroll:Payroll`,
  notifications: $localize`:@@platform-operations-name-notifications:Notifications`,
  documents: $localize`:@@platform-operations-name-documents:Documents`,
  payslips: $localize`:@@platform-operations-name-payslips:Payslips`,
  simulations: $localize`:@@platform-operations-name-simulations:Simulations`,
  subscriptions: $localize`:@@platform-operations-name-subscriptions:Subscriptions`,
  'contract-expiration': $localize`:@@platform-operations-name-contract-expiration:Contract expiry and alerts`,
};

@Component({
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ComponentCardComponent, PageBreadcrumbComponent],
  templateUrl: './operations-workspace.component.html',
  styleUrl: '../../shared/components/common/company-workspace/workspace.css',
  encapsulation: ViewEncapsulation.None,
})
export class OperationsWorkspaceComponent {
  private readonly api = inject(PlatformOperationsApi);
  protected readonly section: OperationsSection = inject(ActivatedRoute).snapshot.data['section'];
  protected readonly snapshot = rxResource<OperationsSnapshot, unknown>({ stream: () => this.api.snapshot(this.section.endpoint) });
  protected readonly errorMessage = apiErrorMessage;
  protected readonly shortcuts = OPERATIONS_SECTIONS.filter(section => section.path !== 'overview');
  protected readonly queueStates = ['waiting', 'active', 'delayed', 'paused', 'failed', 'completed'] as const;
  protected readonly readyLabel = $localize`:@@platform-operations-ready:Ready`;
  protected readonly notReadyLabel = $localize`:@@platform-operations-not-ready:Not ready`;
  protected readonly yesLabel = $localize`:@@platform-operations-yes:Yes`;
  protected readonly noLabel = $localize`:@@platform-operations-no:No`;

  protected label(value: string | null) { return value ? statusLabels[value] ?? value : $localize`:@@platform-operations-status-unknown:Unknown`; }
  protected name(value: string) { return names[value] ?? value; }
  protected queueStateLabel(value: string) { return statusLabels[value] ?? value; }
  protected mib(bytes: number) { return bytes / (1024 * 1024); }
}
