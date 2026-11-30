import { KeyValuePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../../core/api/api-error';
import { ComponentCardComponent } from '../../shared/components/common/component-card/component-card.component';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { SimulationsApi } from './simulations-api.service';
import { Oversight } from './simulations.models';

@Component({
  standalone: true,
  imports: [FormsModule, KeyValuePipe, RouterLink, ComponentCardComponent, PageBreadcrumbComponent],
  styleUrl: './simulations.css',
  template: `
    <app-page-breadcrumb pageTitle="Simulation oversight" i18n-pageTitle="@@simulation-oversight-module-name" />
    <div class="space-y-5">
      <app-component-card title="Company simulation indicators" i18n-title="@@simulation-oversight-company-indicators">
        <form class="flex flex-wrap items-end gap-3" #scope="ngForm" (ngSubmit)="scope.valid && load()">
          <label class="sim-label"><ng-container i18n="@@simulation-oversight-company-id">Company ID</ng-container>
            <input class="sim-input" type="number" min="1" max="2147483647" required name="company" [(ngModel)]="company" [disabled]="busy()">
          </label>
          <button type="submit" class="sim-primary" [disabled]="scope.invalid || busy()" i18n="@@simulation-oversight-view-indicators">View indicators</button>
          <a routerLink="/companies" class="sim-link self-center" i18n="@@simulation-oversight-client-companies">Client companies</a>
        </form>
      </app-component-card>
      @if (busy()) { <p class="sim-muted" role="status" i18n="@@simulation-oversight-loading-indicators">Loading indicators…</p> }
      @if (error()) { <p class="sim-error" role="alert">{{ error() }}</p> }
      @if (summary(); as result) {
        <app-component-card [title]="result.company.name">
          <div class="grid gap-4 sm:grid-cols-3">
            @for (group of groups; track group.key) {
              <section class="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <h2 class="sim-label mb-3">{{ group.label }}</h2>
                <dl class="space-y-2 sim-muted">
                  @for (row of result[group.key] | keyvalue; track row.key) {
                    <div class="flex items-center justify-between gap-2">
                      <dt>{{ statusLabel(row.key) }}</dt><dd class="tabular-nums">{{ row.value }}</dd>
                    </div>
                  } @empty { <p i18n="@@simulation-oversight-no-records">No records.</p> }
                </dl>
              </section>
            }
          </div>
        </app-component-card>
      }
    </div>
  `,
})
export class SimulationOversightComponent {
  private readonly api = inject(SimulationsApi);
  private readonly destroy = inject(DestroyRef);
  protected company: number | null = null;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly summary = signal<Oversight | null>(null);
  protected readonly groups = [
    { key: 'scenarios', label: $localize`:@@simulation-oversight-scenarios:Scenarios` },
    { key: 'runs', label: $localize`:@@simulation-oversight-runs:Runs` },
    { key: 'proposals', label: $localize`:@@simulation-oversight-proposals:Proposals` },
  ] as const;
  private readonly statusLabels: Record<string, string> = {
    DRAFT: $localize`:@@simulation-oversight-status-draft:Draft`,
    READY: $localize`:@@simulation-oversight-status-ready:Ready`,
    SUBMITTED: $localize`:@@simulation-oversight-status-submitted:Submitted`,
    UNDER_REVIEW: $localize`:@@simulation-oversight-status-under-review:Under review`,
    PENDING_APPROVAL: $localize`:@@simulation-oversight-status-pending-approval:Pending approval`,
    APPROVED: $localize`:@@simulation-oversight-status-approved:Approved`,
    REJECTED: $localize`:@@simulation-oversight-status-rejected:Rejected`,
    ARCHIVED: $localize`:@@simulation-oversight-status-archived:Archived`,
    PENDING: $localize`:@@simulation-oversight-status-pending:Pending`,
    VALIDATING: $localize`:@@simulation-oversight-status-validating:Validating`,
    PROCESSING: $localize`:@@simulation-oversight-status-processing:Processing`,
    COMPLETED: $localize`:@@simulation-oversight-status-completed:Completed`,
    PARTIALLY_COMPLETED: $localize`:@@simulation-oversight-status-partially-completed:Partially completed`,
    FAILED: $localize`:@@simulation-oversight-status-failed:Failed`,
    CANCELLED: $localize`:@@simulation-oversight-status-cancelled:Cancelled`,
  };

  protected statusLabel(key: string): string {
    return this.statusLabels[key] ?? key.replaceAll('_', ' ');
  }

  protected async load() {
    const company = this.company;
    if (company == null || !Number.isInteger(company) || company < 1 || company > 2147483647 || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.summary.set(null);
    try {
      this.summary.set(await firstValueFrom(this.api.oversight(company).pipe(takeUntilDestroyed(this.destroy))));
    } catch (error) {
      if (!this.destroy.destroyed) this.error.set(apiErrorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
