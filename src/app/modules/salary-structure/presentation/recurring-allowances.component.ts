import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { RecurringAllowance, RecurringAllowanceCode, RecurringAllowanceInput, recurringAllowanceLabels } from '../domain/recurring-allowance.models';
import { SalaryApi } from '../infrastructure/salary-api.service';

@Component({
  selector: 'app-recurring-allowances',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent],
  templateUrl: './recurring-allowances.component.html',
})
export class RecurringAllowancesComponent implements OnInit {
  @Input({ required: true }) context!: CompanyWorkspace;
  @Input({ required: true }) employee = '';
  private readonly api = inject(SalaryApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly title = $localize`:@@salary-structure-recurring-allowances:Recurring allowances`;
  protected readonly labels = recurringAllowanceLabels;
  protected readonly rows = signal<RecurringAllowance[]>([]);
  protected readonly ready = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected newAmounts: Partial<Record<RecurringAllowanceCode, string>> = {};
  protected edit: { row: RecurringAllowance; amount: string; active: boolean } | null = null;

  ngOnInit() { this.load(); }
  protected canEdit() { return this.context.permissions.includes('salary-structure:assignments:manage'); }
  protected availableCodes() {
    return (Object.keys(this.labels) as RecurringAllowanceCode[])
      .filter(code => !this.rows().some(row => row.code === code));
  }
  protected load() {
    this.request(this.api.allowances(this.context.company.id, this.employee), rows => {
      this.rows.set(rows); this.ready.set(true);
    });
  }
  protected add() {
    if (!this.canEdit() || !this.ready()) return;
    const items: RecurringAllowanceInput[] = [];
    for (const code of this.availableCodes()) {
      const raw = this.newAmounts[code];
      if (!raw?.trim()) continue;
      const amount = normalizeCalculationAmount(raw);
      if (amount === null) { this.invalid(); return; }
      items.push({ code, amount, active: true });
    }
    if (!items.length) { this.invalid(); return; }
    this.request(this.api.addAllowances(this.context.company.id, this.employee, items), rows => {
      this.rows.update(existing => [...existing, ...rows]);
      this.newAmounts = {};
      this.saved();
    });
  }
  protected update() {
    if (!this.canEdit() || !this.edit) return;
    const { row, active } = this.edit;
    const amount = normalizeCalculationAmount(this.edit.amount);
    if (amount === null) { this.invalid(); return; }
    this.request(this.api.updateAllowance(this.context.company.id, this.employee, row, amount, active), saved => {
      this.rows.update(rows => rows.map(item => item.id === saved.id ? saved : item));
      this.edit = null;
      this.saved();
    });
  }
  private invalid() {
    this.error.set($localize`:@@salary-structure-allowance-invalid:Enter a non-negative amount with up to two decimal places.`);
  }
  private saved() { this.notice.set($localize`:@@salary-structure-allowances-saved:Recurring allowances saved.`); }
  private request<T>(source: Observable<T>, onSuccess: (result: T) => void) {
    if (this.busy()) return;
    this.busy.set(true); this.error.set(''); this.notice.set('');
    source.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: onSuccess,
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }
}
