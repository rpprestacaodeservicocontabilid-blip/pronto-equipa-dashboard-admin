import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { PayrollApi } from '../infrastructure/payroll-api.service';
import { payrollFileError, savePayrollFile } from './payroll-file';

@Component({
  selector: 'app-payroll-irt', standalone: true, imports: [FormsModule, ComponentCardComponent],
  template: `
    <app-component-card title="IRT export" i18n-title="@@payroll-irt-title">
      <p class="mb-4 text-sm text-gray-600 dark:text-gray-400" i18n="@@payroll-irt-guidance">The file includes the reconciled payroll for the selected month. Proof of submission is issued separately.</p>
      <form class="space-y-4" (ngSubmit)="download()">
        <div class="flex flex-wrap items-end gap-3">
          <label class="field"><ng-container i18n="@@payroll-irt-month">Payroll month</ng-container>
            <input class="control" type="month" name="month" [(ngModel)]="month" required [disabled]="busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-irt-model">Spreadsheet model</ng-container>
            <select class="control" name="model" [(ngModel)]="model" [disabled]="busy()">
              <option value="DETAILED" i18n="@@payroll-irt-detailed">Detailed (A2.1)</option>
              <option value="SIMPLIFIED" i18n="@@payroll-irt-simplified">Simplified (general regime)</option>
            </select>
          </label>
        </div>
        <label class="flex max-w-2xl items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" class="mt-1 accent-brand-500" name="mapIngombota" [(ngModel)]="mapIngombota" [disabled]="busy()" />
          <ng-container i18n="@@payroll-irt-map-ingombota">Use LUANDA for Ingombota or Ingombotas (Luanda) in this file.</ng-container>
        </label>
        <button class="action action-primary" type="submit" [disabled]="busy() || !month" i18n="@@payroll-irt-download">Download IRT spreadsheet</button>
      </form>
      @if (error()) { <p class="feedback mt-3" role="alert">{{ error() }}</p> }
      @if (notice()) { <p class="notice mt-3" role="status">{{ notice() }}</p> }
    </app-component-card>
  `,
})
export class PayrollIrtComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(PayrollApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected month = luandaDateKey().slice(0, 7);
  protected model: 'DETAILED' | 'SIMPLIFIED' = 'DETAILED';
  protected mapIngombota = false;

  protected download() {
    if (this.busy() || !/^\d{4}-(0[1-9]|1[0-2])$/.test(this.month)) return;
    const { month, model, mapIngombota } = this;
    this.error.set('');
    this.notice.set('');
    this.busy.set(true);
    this.api.exportIrt(this.context().company.id, { month, model, mapIngombota }).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)),
    ).subscribe({
      next: blob => {
        savePayrollFile(blob, `irt-${month}-${model.toLowerCase()}.xlsx`);
        this.notice.set($localize`:@@payroll-irt-downloaded:IRT spreadsheet downloaded.`);
      },
      error: async error => this.error.set(await payrollFileError(error)),
    });
  }
}
