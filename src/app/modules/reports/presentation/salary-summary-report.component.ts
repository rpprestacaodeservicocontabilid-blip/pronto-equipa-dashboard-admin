import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, Input, LOCALE_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { formatCivilDate, luandaDateKey } from '../../../shared/utils/business-date';
import { money } from '../../../shared/utils/format-money';
import { payrollFileDownload } from '../../payroll/presentation/payroll-file';
import { CompanyReportsApi } from '../infrastructure/company-reports-api';
import { SalaryReport, SalaryReportQuery, SalaryReportSelection } from '../domain/salary-report.models';

@Component({
  selector: 'app-salary-summary-report', standalone: true, imports: [FormsModule, NgTemplateOutlet],
  templateUrl: './salary-summary-report.component.html', styleUrl: './platform-reports.css',
})
export class SalarySummaryReportComponent {
  @Input({ required: true }) context!: CompanyWorkspace;
  @Input({ required: true }) annual!: boolean;

  private readonly api = inject(CompanyReportsApi);
  private readonly destroy = inject(DestroyRef);
  private readonly locale = inject(LOCALE_ID);
  protected readonly date = formatCivilDate;
  protected readonly file = payrollFileDownload();
  protected readonly result = signal<SalaryReport | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly amount = (value: string, currency: string) => money(value, currency, this.locale);
  protected readonly states = {
    CLOSED: 'Fechados',
    CALCULATED_APPROVED_CLOSED: 'Calculados, aprovados e fechados',
  };
  protected year = Number(luandaDateKey().slice(0, 4));
  protected from = this.year + '-01-01';
  protected to = this.year + '-12-31';
  protected selection: SalaryReportSelection = 'CLOSED';
  private applied: SalaryReportQuery | null = null;

  protected canExport() {
    return ['reports:exports:create', 'reports:exports:download'].every(grant => this.context.permissions.includes(grant));
  }

  protected load() {
    if (this.busy()) return;
    const query: SalaryReportQuery = this.annual
      ? { year: String(this.year), selection: this.selection }
      : { from: this.from, to: this.to, selection: this.selection };
    if ('year' in query ? !/^[1-9]\d{3}$/.test(query.year) : !query.from || !query.to || query.from > query.to) {
      this.error.set('Indique um ano com quatro algarismos ou um intervalo de datas válido.');
      return;
    }
    this.result.set(null);
    this.applied = null;
    this.error.set('');
    this.busy.set(true);
    this.api.salarySummary(this.context.company.id, query).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)),
    ).subscribe({
      next: data => { this.applied = query; this.result.set(data); },
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }

  protected download(format: 'PDF' | 'XLSX') {
    if (this.applied && this.canExport()) this.file.download(this.api.salarySummaryFile(this.context.company.id, this.applied, format));
  }
}
