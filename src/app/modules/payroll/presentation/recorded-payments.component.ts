import { Component, DestroyRef, LOCALE_ID, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, map } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { createPayrollMoneyFormatter, payrollCents, payrollDate } from '../domain/payroll-format';
import { PaymentMethod, RECORDED_PAYMENTS_MANAGE, RecordedBalance, RecordedMovement, RecordedPaymentsApi } from '../infrastructure/recorded-payments-api.service';
import { payrollQuery, SubmissionKey } from './payroll-ui';

interface PaymentView { balances: RecordedBalance[]; movements: RecordedMovement[] }

@Component({
  selector: 'app-recorded-payments', standalone: true, imports: [FormsModule, ComponentCardComponent],
  templateUrl: './recorded-payments.component.html',
})
export class RecordedPaymentsComponent {
  readonly context = input.required<CompanyWorkspace>();
  readonly targetId = input.required<string>();
  readonly scope = input.required<'period' | 'result'>();
  private readonly api = inject(RecordedPaymentsApi);
  private readonly destroy = inject(DestroyRef);
  private readonly retry = signal(0);
  private readonly paymentKey = new SubmissionKey();
  private readonly reversalKey = new SubmissionKey();
  protected readonly money = createPayrollMoneyFormatter(inject(LOCALE_ID));
  protected readonly date = payrollDate;
  protected readonly today = luandaDateKey();
  protected readonly methods = {
    BANK_TRANSFER: $localize`:@@payroll-recorded-transfer:Bank transfer`, CASH: $localize`:@@payroll-recorded-cash:Cash`,
    CHEQUE: $localize`:@@payroll-recorded-cheque:Cheque`, UNSPECIFIED: $localize`:@@payroll-recorded-unspecified:Unspecified`,
  };
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly canManage = computed(() => this.context().permissions.includes(RECORDED_PAYMENTS_MANAGE));
  private readonly company = computed(() => this.context().company.id);
  private readonly target = computed(() => ({ company: this.company(), id: this.targetId(), scope: this.scope() }));
  protected readonly form = linkedSignal(() => {
    this.target();
    return { paymentDate: '', method: '' as PaymentMethod | '', reference: '', amount: '' };
  });
  protected readonly reversal = linkedSignal((): { id: string; reason: string } => {
    this.target();
    return { id: '', reason: '' };
  });
  protected readonly state = payrollQuery(computed(() => ({ ...this.target(), retry: this.retry() })),
    ({ company, id, scope }): Observable<PaymentView> => scope === 'period'
      ? this.api.period(company, id).pipe(map(data => ({ balances: data.balances, movements: [] })))
      : this.api.result(company, id).pipe(map(data => ({ balances: [data], movements: data.movements }))));

  protected refresh() { this.error.set(''); this.retry.update(value => value + 1); }

  protected canPay(rows: RecordedBalance[]) {
    return this.canManage() && rows.some(row => payrollCents(row.balance) > 0n) &&
      rows.every(row => row.active && !row.excess && (!row.pendingBank || payrollCents(row.balance) === 0n));
  }

  protected submit(rows: RecordedBalance[]) {
    if (this.busy() || !this.canPay(rows)) return;
    const target = this.target();
    const { paymentDate, method, reference, amount: enteredAmount } = this.form();
    if (!paymentDate || paymentDate > this.today || reference.trim().length < 3) return;
    const terms = { paymentDate, ...(method ? { method } : {}), reference: reference.trim() };
    if (target.scope === 'period') {
      const input = { ...terms, expectedBalances: rows.map(({ resultId, balance }) => ({ resultId, balance })) };
      this.send(this.api.confirm(target.company, target.id, input, this.paymentKey.for({ ...target, input })), this.paymentKey);
    } else {
      const amount = normalizeCalculationAmount(enteredAmount, 16);
      if (!method || amount === null || payrollCents(amount) <= 0n || payrollCents(amount) > payrollCents(rows[0].balance)) {
        this.error.set($localize`:@@payroll-recorded-invalid-amount:Enter a positive amount within the outstanding balance, with up to two decimal places.`);
        return;
      }
      const input = { ...terms, method, amount };
      this.send(this.api.record(target.company, target.id, input, this.paymentKey.for({ ...target, input })), this.paymentKey);
    }
  }

  protected canReverse(row: RecordedMovement, data: PaymentView) {
    return this.canManage() && data.balances[0]?.active && !row.originalId && payrollCents(row.amount) > 0n &&
      !data.movements.some(movement => movement.originalId === row.id);
  }

  protected reverse(data: PaymentView) {
    const { id, reason } = this.reversal();
    const row = data.movements.find(movement => movement.id === id);
    if (!row || !this.canReverse(row, data) || reason.trim().length < 3 || this.busy()) return;
    const key = this.reversalKey.for({ ...this.target(), id, reason: reason.trim() });
    this.send(this.api.reverse(this.company(), id, reason.trim(), key), this.reversalKey);
  }

  private send(request: Observable<unknown>, key: SubmissionKey) {
    const target = this.target();
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    request.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: () => {
        key.clear();
        if (this.target() !== target) return;
        this.form.update(value => ({ ...value, amount: '' }));
        this.reversal.set({ id: '', reason: '' });
        this.notice.set($localize`:@@payroll-recorded-updated:Payment movements updated.`);
        this.refresh();
      },
      error: error => { if (this.target() === target) this.error.set(apiErrorMessage(error)); },
    });
  }
}
