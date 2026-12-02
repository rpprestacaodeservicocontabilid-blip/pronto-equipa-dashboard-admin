import { Component, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { PayrollApi } from '../infrastructure/payroll-api.service';
import { payrollFileDownload } from './payroll-file';

@Component({
  selector: 'app-payroll-inss', standalone: true, imports: [FormsModule, ComponentCardComponent],
  template: `
    <app-component-card title="INSS export" i18n-title="@@payroll-inss-title">
      <p class="mb-4 text-sm text-gray-600 dark:text-gray-400" i18n="@@payroll-inss-guidance">The TXT uses the reconciled monthly payroll and supports the general regime. Submit the file separately.</p>
      <form class="flex flex-wrap items-end gap-3" (ngSubmit)="download()">
        <label class="field"><ng-container i18n="@@payroll-irt-month">Payroll month</ng-container>
          <input class="control" type="month" name="month" [(ngModel)]="month" required [disabled]="file.busy()" />
        </label>
        <button class="action action-primary" type="submit" [disabled]="file.busy() || !month" i18n="@@payroll-inss-download">Download INSS TXT</button>
      </form>
      @if (file.error()) { <p class="feedback mt-3" role="alert">{{ file.error() }}</p> }
      @if (file.notice()) { <p class="notice mt-3" role="status">{{ file.notice() }}</p> }
    </app-component-card>
  `,
})
export class PayrollInssComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(PayrollApi);
  protected readonly file = payrollFileDownload();
  protected month = luandaDateKey().slice(0, 7);

  protected download() {
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(this.month)) this.file.download(this.api.exportInss(this.context().company.id, this.month));
  }
}
