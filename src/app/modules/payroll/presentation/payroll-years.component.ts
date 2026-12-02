import { Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { apiErrorMessage } from '../../../core/api/api-error';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { PayrollApi } from '../infrastructure/payroll-api.service';

@Component({
  selector: 'app-payroll-years', standalone: true, imports: [FormsModule, ComponentCardComponent],
  template: `
    <app-component-card [title]="title">
      @if (error()) { <p role="alert" class="feedback mb-3">{{ error() }}</p> }
      @if (context().permissions.includes('payroll:periods:create')) {
        <form #form="ngForm" class="mb-4 flex flex-wrap items-end gap-3" (ngSubmit)="form.valid && create()">
          <label class="field"><ng-container i18n="@@payroll-year-field">Year</ng-container>
            <input class="control" type="number" min="2000" max="2100" step="1" name="year" [(ngModel)]="year" required />
          </label>
          <button class="action action-primary" [disabled]="busy() || form.invalid" i18n="@@payroll-create-year">Create payroll year</button>
        </form>
      }
      @if (busy()) { <p role="status" i18n="@@payroll-years-loading">Loading payroll years…</p> }
      <ul class="divide-y divide-gray-200 dark:divide-gray-800">
        @for (entry of years(); track entry.year) { <li class="py-2">{{ entry.year }}</li> }
        @empty { @if (!busy() && !error()) { <li i18n="@@payroll-years-empty">No payroll years recorded.</li> } }
      </ul>
    </app-component-card>
  `,
})
export class PayrollYearsComponent implements OnInit {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(PayrollApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly title = $localize`:@@payroll-years:Payroll years`;
  protected readonly years = signal<{ year: number }[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected year: number | null = Number(luandaDateKey().slice(0, 4));

  ngOnInit() {
    this.busy.set(true);
    this.api.years(this.context().company.id).pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: years => this.years.set(years),
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }

  protected create() {
    const year = this.year;
    if (this.busy() || !this.context().permissions.includes('payroll:periods:create') ||
      year == null || !Number.isInteger(year) || year < 2000 || year > 2100) return;
    this.busy.set(true); this.error.set('');
    this.api.createYear(this.context().company.id, year).pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: entry => this.years.update(rows => [...rows.filter(row => row.year !== entry.year), entry].sort((a, b) => b.year - a.year)),
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }
}
