export const TODAY = () => new Date().toISOString().slice(0, 10);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_CENTS = 999_999_999_999_999_999n;
export function cents(raw: string | null | undefined) {
  if (raw == null) return null;
  const match = /^(0|[1-9]\d*)(?:[.,](\d{1,2}))?$/.exec(String(raw).trim());
  return match ? BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0')) : null;
}
export function decimal(value: bigint) {
  const absolute = value < 0n ? -value : value;
  return (value < 0n ? '-' : '') + (absolute / 100n).toString() + '.' + (absolute % 100n).toString().padStart(2, '0');
}
export function money(input: string | bigint | null | undefined, currency = 'AOA') {
  const value = typeof input === 'bigint' ? input : cents(input);
  if (value === null) return '—';
  const [whole, fraction] = decimal(value).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + ',' + fraction + ' ' + (currency === 'AOA' ? 'Kz' : currency);
}
export function amount(input: string, positive = false) {
  const value = cents(input);
  if (value === null || value > MAX_CENTS || (positive && value === 0n)) throw new Error($localize`:@@salary-structure-invalid-amount:Enter a valid amount with up to two decimal places.`);
  return decimal(value);
}
export function percent(input: string) {
  const value = input.trim().replace(',', '.');
  if (!/^(0|[1-9]\d{0,2})(\.\d{1,4})?$/.test(value)) throw new Error($localize`:@@salary-structure-invalid-percentage:Enter a percentage from 0 to 999.9999.`);
  return value;
}
export function validDate(value: string) {
  const timestamp = Date.parse(value + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}
const humanLabels: Record<string, string> = {
  ACTIVE: $localize`:@@salary-structure-active:Active`, INACTIVE: $localize`:@@salary-structure-inactive:Inactive`,
  DRAFT: $localize`:@@salary-structure-draft:Draft`, PENDING_APPROVAL: $localize`:@@salary-structure-pending-approval:Pending approval`,
  APPROVED: $localize`:@@salary-structure-approved:Approved`, REJECTED: $localize`:@@salary-structure-rejected:Rejected`,
  APPLIED: $localize`:@@salary-structure-applied:Applied`, INVALID: $localize`:@@salary-structure-invalid:Invalid or failed`,
  BASE_SALARY: $localize`:@@salary-structure-base-salary:Base salary`, ALLOWANCE: $localize`:@@salary-structure-allowance:Allowance`,
  BONUS: $localize`:@@salary-structure-bonus:Bonus`, COMMISSION: $localize`:@@salary-structure-commission:Commission`,
  BENEFIT: $localize`:@@salary-structure-benefit:Benefit`, COMPLEMENT: $localize`:@@salary-structure-complement:Complement`,
  ONE_TIME: $localize`:@@salary-structure-one-time:One time`, FIXED_AMOUNT: $localize`:@@salary-structure-fixed-amount:Fixed amount`,
  PERCENTAGE: $localize`:@@salary-structure-percentage:Percentage`, VARIABLE_INPUT: $localize`:@@salary-structure-variable-input:Variable input`,
  FORMULA: $localize`:@@salary-structure-formula:Formula`, CONDITIONAL: $localize`:@@salary-structure-conditional:Conditional`,
  MONTHLY: $localize`:@@salary-structure-monthly:Monthly`, WEEKLY: $localize`:@@salary-structure-weekly:Weekly`,
  BIWEEKLY: $localize`:@@salary-structure-biweekly:Biweekly`, ANNUAL: $localize`:@@salary-structure-annual:Annual`,
};
export function human(value: string) { return humanLabels[value] ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, first => first.toUpperCase()); }
export function effective(row: { effectiveFrom: string; effectiveTo: string | null }, date: string) {
  return row.effectiveFrom <= date && (!row.effectiveTo || row.effectiveTo >= date);
}
export function jsonConfig(input: string) {
  if (!input.trim()) return {};
  let value: unknown;
  try { value = JSON.parse(input); } catch { throw new Error($localize`:@@salary-structure-invalid-json:Rules must be valid JSON.`); }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error($localize`:@@salary-structure-json-object:Rules must be a JSON object.`);
  return value as Record<string, unknown>;
}
