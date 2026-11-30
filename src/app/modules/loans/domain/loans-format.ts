const CURRENCY = 'Kz';
const DECIMAL = /^(0|[1-9]\d*)(?:[.,](\d{1,2}))?$/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function cents(input: string | null | undefined): bigint | null {
  const match = DECIMAL.exec(String(input ?? '').trim());
  return match ? BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0')) : null;
}

export function decimal(value: bigint) {
  const magnitude = value < 0n ? -value : value;
  return (value < 0n ? '-' : '') + magnitude / 100n + '.' + String(magnitude % 100n).padStart(2, '0');
}

export function amount(input: string, allowZero = false) {
  const value = cents(input);
  if (value === null || value > 999_999_999_999_999n || (!allowZero && value === 0n)) {
    throw new Error($localize`:@@loans-enter-a-valid-amount-in-kz-with-up-to-two-decimal-places:Enter a valid amount in Kz with up to two decimal places.`);
  }
  return decimal(value);
}

export function money(value: string | bigint | null | undefined, currency = 'AOA') {
  if (value == null) return '—';
  const parsed = typeof value === 'bigint' ? value : cents(value);
  if (parsed === null) return '—';
  const [whole, fraction] = decimal(parsed).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + ',' + fraction + ' ' + (currency === 'AOA' ? CURRENCY : currency);
}

const labels: Record<string, string> = {
  LOAN: $localize`:@@loans-loan:Loan`,
  SALARY_ADVANCE: $localize`:@@loans-salary-advance:Salary advance`,
  EXTRAORDINARY_ADVANCE: $localize`:@@loans-extraordinary-advance:Extraordinary advance`,
  MONTHLY: $localize`:@@loans-monthly:Monthly`,
  BIWEEKLY: $localize`:@@loans-every-two-weeks:Every two weeks`,
  WEEKLY: $localize`:@@loans-weekly:Weekly`,
  DRAFT: $localize`:@@loans-draft:Draft`,
  PENDING_APPROVAL: $localize`:@@loans-pending-approval:Pending approval`,
  APPROVED: $localize`:@@loans-approved:Approved`,
  REJECTED: $localize`:@@loans-rejected:Rejected`,
  CANCELLED: $localize`:@@loans-cancelled:Cancelled`,
  ACTIVE: $localize`:@@loans-active:Active`,
  SUSPENDED: $localize`:@@loans-suspended:Suspended`,
  SETTLED: $localize`:@@loans-settled:Settled`,
  PENDING_DISBURSEMENT: $localize`:@@loans-pending-disbursement:Pending disbursement`,
  PENDING: $localize`:@@loans-pending:Pending`,
  PARTIALLY_PAID: $localize`:@@loans-partially-paid:Partially paid`,
  PAID: $localize`:@@loans-paid:Paid`,
  OVERDUE: $localize`:@@loans-overdue:Overdue`,
  REQUESTED: $localize`:@@loans-requested:Requested`,
  CONFIRMED: $localize`:@@loans-confirmed:Confirmed`,
  PARTIAL: $localize`:@@loans-partial:Partial`,
  REVERSED: $localize`:@@loans-reversed:Reversed`,
  FAILED: $localize`:@@loans-failed:Failed`,
  CURRENT: $localize`:@@loans-current:Current`,
  SUPERSEDED: $localize`:@@loans-superseded:Superseded`,
  BANK_TRANSFER: $localize`:@@loans-bank-transfer:Bank transfer`,
  CASH: $localize`:@@loans-cash:Cash`,
  OTHER: $localize`:@@loans-other:Other`,
  DISBURSEMENT: $localize`:@@loans-disbursement:Disbursement`,
  REPAYMENT: $localize`:@@loans-repayment:Repayment`,
  DEDUCTION: $localize`:@@loans-deduction:Deduction`,
  PAYROLL_DEDUCTION: $localize`:@@loans-payroll-deduction:Payroll deduction`,
  REVERSAL: $localize`:@@loans-reversal:Reversal`,
  SETTLEMENT: $localize`:@@loans-settlement:Settlement`,
  ADJUSTMENT: $localize`:@@loans-adjustment:Adjustment`,
};

export function label(value: string) {
  return labels[value] ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, initial => initial.toUpperCase());
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function validDate(value: string) {
  const millis = Date.parse(value + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(millis) && new Date(millis).toISOString().slice(0, 10) === value;
}

