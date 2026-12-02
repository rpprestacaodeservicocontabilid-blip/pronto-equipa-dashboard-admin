import { Component, DestroyRef, LOCALE_ID, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { createPayrollMoneyFormatter } from '../../payroll/domain/payroll-format';
import { DaytimeOvertimeEstimate, PayrollEngineApi } from '../infrastructure/payroll-engine-api.service';
import { engineErrorMessage } from './engine-error';

@Component({
  selector: 'app-daytime-overtime', standalone: true, imports: [FormsModule],
  template: `
    <details class="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <summary class="cursor-pointer font-semibold" i18n="@@payroll-engine-daytime-overtime">Daytime overtime estimate</summary>
      <p class="my-3 text-sm" i18n="@@payroll-engine-daytime-overtime-scope">Estimate for normal daytime overtime. Night work, holidays, rest days and authorization require separate review.</p>
      <form class="flex flex-wrap items-end gap-3" (ngSubmit)="estimate()">
        <label class="field"><ng-container i18n="@@payroll-engine-base-salary-kz">Base salary (Kz)</ng-container>
          <input class="control" name="referenceBase" inputmode="decimal" maxlength="25" [disabled]="working()" [(ngModel)]="base" (ngModelChange)="result.set(null)" />
        </label>
        <label class="field"><ng-container i18n="@@payroll-engine-overtime-weekly-hours">Weekly hours</ng-container>
          <input class="control" name="weeklyHours" inputmode="decimal" maxlength="12" [disabled]="working()" [(ngModel)]="hours" (ngModelChange)="result.set(null)" />
        </label>
        <label class="field"><ng-container i18n="@@payroll-engine-overtime-monthly-minutes">Total overtime minutes in the month</ng-container>
          <input class="control" name="monthlyMinutes" type="number" min="0" step="1" [disabled]="working()" [(ngModel)]="minutes" (ngModelChange)="result.set(null)" />
        </label>
        <button class="action" [disabled]="working()" i18n="@@payroll-engine-estimate-overtime">Estimate overtime</button>
      </form>
      @if (error()) { <p class="feedback mt-3" role="alert">{{ error() }}</p> }
      @if (result(); as value) {
        <p class="mt-3 text-sm" role="status" i18n="@@payroll-engine-overtime-estimate-result">Hourly reference {{ money(value.hourlyReference, 'AOA') }} · {{ value.payableMinutes }} payable minutes · Estimated amount {{ money(value.amount, 'AOA') }}</p>
      }
    </details>
  `,
})
export class DaytimeOvertimeComponent {
  readonly companyId = input.required<number>();
  private readonly api = inject(PayrollEngineApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly money = createPayrollMoneyFormatter(inject(LOCALE_ID));
  protected readonly result = signal<DaytimeOvertimeEstimate | null>(null);
  protected readonly error = signal('');
  protected readonly working = signal(false);
  protected base = '';
  protected hours = '';
  protected minutes: number | null = null;

  protected estimate() {
    if (this.working()) return;
    const baseSalary = normalizeCalculationAmount(this.base);
    const weeklyHours = this.hours.trim().replace(',', '.');
    const monthlyMinutes = this.minutes;
    this.result.set(null);
    this.error.set('');
    if (baseSalary === null || !/^\d{1,2}(\.\d{1,6})?$/.test(weeklyHours) || Number(weeklyHours) <= 0 ||
      Number(weeklyHours) > 54 || monthlyMinutes === null || !Number.isSafeInteger(monthlyMinutes) || monthlyMinutes < 0) {
      this.error.set($localize`:@@payroll-engine-overtime-invalid:Enter a valid base salary, up to 54 weekly hours and whole overtime minutes.`);
      return;
    }
    this.working.set(true);
    this.api.daytimeOvertime(this.companyId(), { baseSalary, weeklyHours, monthlyMinutes }).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.working.set(false)),
    ).subscribe({
      next: result => this.result.set(result),
      error: error => this.error.set(engineErrorMessage(error)),
    });
  }
}
