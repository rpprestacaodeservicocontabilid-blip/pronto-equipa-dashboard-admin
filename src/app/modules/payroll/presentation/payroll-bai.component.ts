import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { payrollDate, payrollLabel } from '../domain/payroll-format';
import { RUN_TITLES } from '../domain/payroll.models';
import { PayrollApi } from '../infrastructure/payroll-api.service';
import { payrollFileDownload } from './payroll-file';
import { payrollQuery } from './payroll-ui';

@Component({
  selector: 'app-payroll-bai', standalone: true, imports: [FormsModule, ComponentCardComponent],
  template: `
    <app-component-card title="BAI export" i18n-title="@@payroll-bai-title">
      <p class="mb-4 text-sm text-gray-600 dark:text-gray-400" i18n="@@payroll-bai-guidance">The file includes outstanding amounts for the selected runs. Submit it separately to the bank.</p>
      @let result = state();
      @if (!result) { <p role="status" i18n="@@payroll-loading-periods">Loading payroll periods…</p> }
      @else if ('error' in result) {
        <p class="feedback" role="alert">{{ result.error }}</p>
        <button class="action" type="button" (click)="retry()" i18n="@@payroll-retry">Try again</button>
      } @else {
        <form class="space-y-4" (ngSubmit)="download()">
          <label class="field max-w-sm"><ng-container i18n="@@payroll-period">Payroll period</ng-container>
            <select class="control" name="period" required [ngModel]="periodId()" (ngModelChange)="changePeriod($event)" [disabled]="file.busy()">
              <option value="">—</option>
              @for (period of result.data.periods; track period.id) {
                <option [value]="period.id">{{ date(period.startDate) }} – {{ date(period.endDate) }}</option>
              }
            </select>
          </label>
          @if (periodId()) {
            <fieldset class="space-y-2" [disabled]="file.busy()">
              <legend class="mb-2 text-sm font-medium" i18n="@@payroll-bai-select-runs">Payroll runs to export</legend>
              @for (run of eligible(); track run.id) {
                <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input class="accent-brand-500" type="checkbox" [checked]="selected().includes(run.id)" (change)="toggleRun(run.id)" />
                  {{ titles[run.runType] }} · {{ label(run.status) }} · {{ date(run.createdAt, true) }} · {{ run.id.slice(0, 8) }}
                </label>
              } @empty { <p class="text-sm" i18n="@@payroll-bai-no-runs">No calculated, approved or closed runs in this period.</p> }
            </fieldset>
          }
          <div class="flex flex-wrap items-end gap-3">
            <label class="field"><ng-container i18n="@@payroll-bai-date">Payment date for the file</ng-container>
              <input class="control" type="date" required name="paymentDate" min="1900-01-01" [(ngModel)]="paymentDate" [disabled]="file.busy()" />
            </label>
            <label class="field"><ng-container i18n="@@payroll-reference">Reference</ng-container>
              <input class="control" name="reference" required minlength="3" maxlength="200" [(ngModel)]="reference" [disabled]="file.busy()" />
            </label>
            <button class="action action-primary" type="submit" [disabled]="file.busy() || !selected().length || !paymentDate || reference.trim().length < 3" i18n="@@payroll-bai-download">Download BAI XLS</button>
          </div>
        </form>
      }
      @if (file.error()) { <p class="feedback mt-3" role="alert">{{ file.error() }}</p> }
      @if (file.notice()) { <p class="notice mt-3" role="status">{{ file.notice() }}</p> }
    </app-component-card>
  `,
})
export class PayrollBaiComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(PayrollApi);
  private readonly revision = signal(0);
  protected readonly file = payrollFileDownload();
  protected readonly date = payrollDate;
  protected readonly label = payrollLabel;
  protected readonly titles = RUN_TITLES;
  protected readonly periodId = signal('');
  protected readonly selected = signal<string[]>([]);
  protected paymentDate = '';
  protected reference = '';
  protected readonly state = payrollQuery(computed(() => ({ company: this.context().company.id, revision: this.revision() })),
    ({ company }) => forkJoin({ periods: this.api.allPeriods(company), runs: this.api.allRuns(company) }));
  protected readonly eligible = computed(() => {
    const state = this.state();
    return state && 'data' in state ? state.data.runs.filter(run => run.periodId === this.periodId() &&
      run.runType !== 'SIMULATION' && ['READY_FOR_REVIEW', 'SUBMITTED', 'APPROVED', 'CLOSED'].includes(run.status)) : [];
  });

  protected retry() { this.revision.update(value => value + 1); }

  protected changePeriod(id: string) {
    this.periodId.set(id);
    this.selected.set([]);
    const state = this.state();
    this.paymentDate = state && 'data' in state ? state.data.periods.find(period => period.id === id)?.paymentDate ?? '' : '';
  }

  protected toggleRun(id: string) {
    this.selected.update(values => values.includes(id) ? values.filter(value => value !== id) : [...values, id]);
  }

  protected download() {
    const periodId = this.periodId();
    const runIds = this.eligible().filter(run => this.selected().includes(run.id)).map(run => run.id);
    const reference = this.reference.trim();
    if (!periodId || !runIds.length || !this.paymentDate || reference.length < 3) return;
    this.file.download(this.api.exportBai(this.context().company.id, { periodId, runIds, paymentDate: this.paymentDate, reference }), 'bai-salarios.xls');
  }
}
