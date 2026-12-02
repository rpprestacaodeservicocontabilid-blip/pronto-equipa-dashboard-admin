import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, map, switchMap } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { payrollMoney } from '../domain/payroll-format';
import { PayrollRun } from '../domain/payroll.models';
import { ChristmasConfirmation, PayrollPreparation, PayrollPreparationEntry } from '../domain/payroll-preparation.models';
import { collectPayrollPages, PayrollApi } from '../infrastructure/payroll-api.service';
import { MonthlyRubric, normalizeMonthlyRubrics } from '../domain/monthly-rubrics';
import { MonthlyRubricsComponent } from './monthly-rubrics.component';

@Component({
  selector: 'app-payroll-preparation',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent, MonthlyRubricsComponent],
  templateUrl: './payroll-preparation.component.html',
})
export class PayrollPreparationComponent implements OnInit {
  @Input({ required: true }) context!: CompanyWorkspace;
  @Input({ required: true }) run!: PayrollRun;
  @Output() changed = new EventEmitter<void>();
  private readonly api = inject(PayrollApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly data = signal<PayrollPreparation | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  private readonly names = signal(new Map<string, string>());
  protected readonly money = payrollMoney;
  protected readonly title = $localize`:@@payroll-salary-preparation:Salary preparation`;
  protected selection = '';
  protected percentage: 50 | 100 = 50;
  protected foundation = '';
  protected returnReason = '';
  protected rubricEmployee = '';
  protected rubricDraft: MonthlyRubric[] = [];
  protected confirmations: Record<string, { months: number | null; confirmed: boolean }> = {};

  ngOnInit() {
    this.load();
    if (this.context.permissions.includes('employees.read')) {
      collectPayrollPages(page => this.api.employees(this.context.company.id, page).pipe(map(reply => ({
        data: reply.data, total: reply.pagination.total, page, limit: reply.pagination.limit,
      })))).pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: workers => this.names.set(new Map(workers.map(worker => [worker.id, worker.firstName + ' ' + worker.lastName]))),
        error: () => undefined,
      });
    }
  }
  protected employeeName(id: string) { return this.names().get(id) ?? id; }

  protected load() { this.request(this.api.preparation(this.context.company.id, this.run.id)); }

  protected canEdit() {
    const status = this.data()?.status ?? this.run.status;
    return this.context.permissions.includes('payroll:runs:validate') && ['DRAFT', 'READY_FOR_REVIEW'].includes(status);
  }

  protected startRubrics(entry: PayrollPreparationEntry) {
    if (!this.canEdit() || this.busy() || this.data()?.year !== 2026) return;
    this.rubricEmployee = entry.employeeId;
    this.rubricDraft = entry.monthlyRubrics.map(row => ({ ...row }));
    this.error.set('');
  }

  protected saveRubrics() {
    const preparation = this.data();
    if (!this.canEdit() || !preparation || preparation.year !== 2026 || !this.rubricEmployee) return;
    const rubrics = normalizeMonthlyRubrics(this.rubricDraft);
    if (!rubrics) {
      this.error.set($localize`:@@payroll-invalid-monthly-rubrics:Check the amounts and evidence before saving the monthly rubrics.`);
      return;
    }
    this.request(this.api.saveMonthlyRubrics(this.context.company.id, preparation, this.rubricEmployee, rubrics), true);
  }

  protected refresh() {
    if (!this.canEdit()) return;
    const current = this.data();
    const run = current ? { ...this.run, version: current.version } : this.run;
    this.request(this.api.refreshPreparation(this.context.company.id, run), true);
  }

  protected canReturnToDraft() {
    return ['APPROVED', 'READY_FOR_REVIEW'].includes(this.data()?.status ?? this.run.status) &&
      this.context.permissions.includes('payroll:approvals:approve');
  }

  protected returnToDraft() {
    if (!this.canReturnToDraft() || this.returnReason.trim().length < 3) return;
    const company = this.context.company.id;
    const current = this.data();
    const run = current ? { ...this.run, version: current.version } : this.run;
    this.request(this.api.returnToDraft(company, run, this.returnReason.trim()).pipe(
      switchMap(() => this.api.preparation(company, run.id)),
    ), true);
  }

  protected choose(selection: string) {
    this.selection = selection;
    this.foundation = '';
    this.confirmations = {};
    for (const entry of this.selectedEntries()) {
      this.confirmations[entry.employeeId] = {
        months: selection === 'batch' ? entry.suggestedMonths : entry.christmas?.confirmedMonths ?? null,
        confirmed: false,
      };
    }
  }

  protected selectedEntries(): PayrollPreparationEntry[] {
    const entries = this.data()?.entries ?? [];
    return this.selection === 'batch' ? entries : entries.filter(entry => entry.employeeId === this.selection);
  }

  protected apply() {
    const data = this.data();
    if (!data || !this.canEdit()) return;
    const batch = this.selection === 'batch';
    const foundation = this.foundation.trim();
    const entries = this.selectedEntries();
    const input: ChristmasConfirmation[] = [];
    for (const entry of entries) {
      const confirmation = this.confirmations[entry.employeeId];
      const months = confirmation?.months;
      if (!entry.salaryHistory.baseSalary || !confirmation?.confirmed || months == null ||
        !Number.isInteger(months) || months < 0 || months > 12) {
        this.invalid();
        return;
      }
      input.push({ employeeId: entry.employeeId, fingerprint: entry.fingerprint,
        confirmedMonths: months, confirmEffectiveService: true });
    }
    if (!input.length || (batch && (data.year !== 2026 || input.length !== this.run.employeeIds.length)) ||
      (this.percentage === 100 && foundation.length < 10) || foundation.length > (batch ? 200 : 1000)) {
      this.invalid();
      return;
    }
    this.request(this.api.christmas(this.context.company.id, data, this.percentage, foundation, input, batch), true);
  }

  private invalid() {
    this.error.set($localize`:@@payroll-christmas-invalid:Check the historical base, confirm 0 to 12 months of effective service and justify a 100% payment.`);
  }

  private request(source: Observable<PayrollPreparation>, changed = false) {
    if (this.busy()) return;
    this.busy.set(true); this.error.set(''); this.notice.set('');
    source.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: value => {
        this.data.set(value);
        this.rubricEmployee = '';
        this.choose('');
        if (changed) {
          this.notice.set($localize`:@@payroll-preparation-saved:Preparation saved. Review it before approval.`);
          this.changed.emit();
        }
      },
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }
}
