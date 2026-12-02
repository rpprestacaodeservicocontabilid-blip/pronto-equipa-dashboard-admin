const canonicalAmount = /^(0|[1-9]\d*)(?:\.(\d{1,2}))?$/;
const spacedAmount = /^(\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.](\d{1,2}))?$/;
const dottedAmount = /^(\d{1,3}(?:\.\d{3})+),(\d{1,2})$/;
const commaGroupedAmount = /^(\d{1,3}(?:,\d{3})+)\.(\d{1,2})$/;

/** Normalizes a payroll input to decimal text without rounding or using floating point. */
export function normalizeCalculationAmount(value: string, maxWholeDigits = 12): string | null {
  const text = value.trim().replace(/\s*Kz$/i, '').trimEnd();
  const grouped = spacedAmount.exec(text) ?? dottedAmount.exec(text) ?? commaGroupedAmount.exec(text);
  const normalized = grouped
    ? grouped[1].replace(/[., \u00a0\u202f]/g, '') + (grouped[2] ? '.' + grouped[2] : '')
    : text.replace(',', '.');
  const match = canonicalAmount.exec(normalized);
  return match && match[1].length <= maxWholeDigits ? match[1] + '.' + (match[2] ?? '').padEnd(2, '0') : null;
}
