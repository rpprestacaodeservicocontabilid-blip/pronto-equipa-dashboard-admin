const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const timeStamp = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Luanda',
});

export function payrollDate(value: string | null | undefined, withTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : (withTime ? timeStamp : shortDate).format(date);
}

export function createPayrollMoneyFormatter(locale: string) {
  const wholeAmount = new Intl.NumberFormat(locale);
  const decimal = wholeAmount.formatToParts(1.1).find(part => part.type === 'decimal')?.value ?? '.';
  return (value: string | number | null | undefined, currency?: string): string => {
    if (value == null) return '—';
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(value));
    if (!match) return '—';
    const [, sign, whole, fraction] = match;
    const symbol = currency === 'AOA' ? 'Kz' : currency;
    return sign + wholeAmount.format(BigInt(whole)) + decimal + (fraction ?? '').padEnd(2, '0') + (symbol ? ' ' + symbol : '');
  };
}

export const payrollMoney = createPayrollMoneyFormatter('pt-AO');

export function payrollCents(amount: string | number) {
  const [whole, fraction = ''] = String(amount).split('.');
  const absolute = BigInt(whole.replace(/^-/, '')) * 100n + BigInt(fraction.padEnd(2, '0'));
  return whole.startsWith('-') ? -absolute : absolute;
}

export function centsAmount(amount: bigint) {
  const absolute = amount < 0 ? -amount : amount;
  return (amount < 0 ? '-' : '') + absolute / 100n + '.' + String(absolute % 100n).padStart(2, '0');
}

export function payrollLabel(value: string) {
  const labels: Record<string, string> = {
    DRAFT: $localize`:@@payroll-status-draft:Draft`, VALIDATING: $localize`:@@payroll-status-validating:Validating`,
    VALIDATION_FAILED: $localize`:@@payroll-status-validation-failed:Validation failed`, PROCESSING: $localize`:@@payroll-status-processing:Processing`,
    PARTIALLY_PROCESSED: $localize`:@@payroll-status-partially-processed:Partially processed`, FAILED: $localize`:@@payroll-status-failed:Failed`,
    READY_FOR_REVIEW: $localize`:@@payroll-status-ready-review:Ready for review`, SUBMITTED: $localize`:@@payroll-status-submitted:Submitted`,
    APPROVED: $localize`:@@payroll-status-approved:Approved`, REJECTED: $localize`:@@payroll-status-rejected:Rejected`,
    CLOSED: $localize`:@@payroll-status-closed:Closed`, CANCELLED: $localize`:@@payroll-status-cancelled:Cancelled`,
    OPEN: $localize`:@@payroll-status-open:Open`, INDIVIDUAL: $localize`:@@payroll-scope-individual:Individual`,
    COLLECTIVE: $localize`:@@payroll-scope-collective:Collective`, HIGH: $localize`:@@payroll-severity-high:High`,
    MEDIUM: $localize`:@@payroll-severity-medium:Medium`, LOW: $localize`:@@payroll-severity-low:Low`,
    COMPLETED: $localize`:@@payroll-status-completed:Completed`, REQUESTED: $localize`:@@payroll-status-requested:Requested`,
    PENDING: $localize`:@@payroll-status-pending:Pending`, PREPARED: $localize`:@@payroll-status-prepared:Prepared`,
    EXECUTING: $localize`:@@payroll-status-executing:Executing`, RECONCILED: $localize`:@@payroll-status-reconciled:Reconciled`,
    INVALID: $localize`:@@payroll-status-invalid:Invalid`, BLOCKING: $localize`:@@payroll-status-blocking:Blocking`,
    WARNING: $localize`:@@payroll-status-warning:Warning`, CRITICAL: $localize`:@@payroll-severity-critical:Critical`,
  };
  return labels[value] ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, initial => initial.toUpperCase());
}

export function isPayrollId(id: string) {
  return /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id);
}
