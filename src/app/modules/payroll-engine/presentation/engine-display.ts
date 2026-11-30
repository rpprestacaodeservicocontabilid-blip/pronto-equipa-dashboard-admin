import type { RunType } from '../../payroll/domain/payroll.models';

export const ENGINE_RUN_TITLES: Record<RunType, string> = {
  REGULAR: $localize`:@@payroll-engine-regular:Regular`,
  OFF_CYCLE: $localize`:@@payroll-engine-off-cycle:Off-cycle`,
  SUPPLEMENTARY: $localize`:@@payroll-engine-supplementary:Supplementary`,
  RETROACTIVE: $localize`:@@payroll-engine-retroactive:Retroactive`,
  CORRECTION: $localize`:@@payroll-engine-correction:Correction`,
  TERMINATION: $localize`:@@payroll-engine-termination:Termination`,
  SIMULATION: $localize`:@@payroll-engine-simulation:Simulation`,
};

const labels = new Map<string, () => string>([
  ['EARNING', () => $localize`:@@payroll-engine-earning:Earning`],
  ['DEDUCTION', () => $localize`:@@payroll-engine-deduction:Deduction`],
  ['EMPLOYER_COST', () => $localize`:@@payroll-engine-employer-cost:Employer cost`],
  ['WARNING', () => $localize`:@@payroll-engine-warning:Warning`],
  ['BLOCKING', () => $localize`:@@payroll-engine-blocking:Blocking`],
]);

const recordedMessages = new Map<string, () => string>([
  ['Base salary adjusted for the effective days in the period.', () => $localize`:@@payroll-engine-base-salary-adjusted-for-the-effective-days-in-the-period:Base salary adjusted for the effective days in the period.`],
  ['Salary adjusted for effective days.', () => $localize`:@@payroll-engine-salary-adjusted-for-effective-days:Salary adjusted for effective days.`],
  ['Employee and employer contributions from the versioned contribution base.', () => $localize`:@@payroll-engine-employee-and-employer-contributions-from-the-versioned-contribution-base:Employee and employer contributions from the versioned contribution base.`],
  ['Income tax withheld using the versioned tax brackets.', () => $localize`:@@payroll-engine-income-tax-withheld-using-the-versioned-tax-brackets:Income tax withheld using the versioned tax brackets.`],
  ['Authorised deduction allocated by priority after statutory deductions.', () => $localize`:@@payroll-engine-authorised-deduction-allocated-by-priority-after-statutory-deductions:Authorised deduction allocated by priority after statutory deductions.`],
  ['Difference between recalculated and immutable historical payroll result.', () => $localize`:@@payroll-engine-difference-between-recalculated-and-immutable-historical-payroll-result:Difference between recalculated and immutable historical payroll result.`],
  ['Absence adjustment applied to base remuneration (authorised occurrence).', () => $localize`:@@payroll-engine-absence-adjustment-applied-to-base-remuneration-authorised-occurrence:Absence adjustment applied to base remuneration (authorised occurrence).`],
  ['Absence adjustment applied to base remuneration (unjustified occurrence).', () => $localize`:@@payroll-engine-absence-adjustment-applied-to-base-remuneration-unjustified-occurrence:Absence adjustment applied to base remuneration (unjustified occurrence).`],
  ['An unauthorised deduction was excluded from this calculation.', () => $localize`:@@payroll-engine-an-unauthorised-deduction-was-excluded-from-this-calculation:An unauthorised deduction was excluded from this calculation.`],
  ['A deduction category is not enabled by the applicable rule set.', () => $localize`:@@payroll-engine-a-deduction-category-is-not-enabled-by-the-applicable-rule-set:A deduction category is not enabled by the applicable rule set.`],
  ['The requested deduction exceeded the available payroll deduction limit.', () => $localize`:@@payroll-engine-the-requested-deduction-exceeded-the-available-payroll-deduction-limit:The requested deduction exceeded the available payroll deduction limit.`],
  ['The requested deduction exceeded the available limit.', () => $localize`:@@payroll-engine-the-requested-deduction-exceeded-the-available-limit:The requested deduction exceeded the available limit.`],
]);

const recordedFormulas: readonly [RegExp, (parts: RegExpExecArray) => string][] = [
  [/^base ([^;]+); employee ([^;]+); employer ([^;]+)$/u, ([, base, employee, employer]) =>
    $localize`:@@payroll-engine-contribution-formula:base ${base}:BASE:; employee ${employee}:EMPLOYEE:; employer ${employer}:EMPLOYER:`],
  [/^taxable base ([^;]+); brackets ([^;]+)$/u, ([, base, brackets]) =>
    $localize`:@@payroll-engine-tax-brackets-formula:taxable base ${base}:BASE:; brackets ${brackets}:BRACKETS:`],
  [/^taxable base ([^;]+); method ([^;]+)$/u, ([, base, method]) =>
    $localize`:@@payroll-engine-tax-method-formula:taxable base ${base}:BASE:; method ${method}:METHOD:`],
  [/^requested ([^;]+); remaining ([^;]+)$/u, ([, requested, remaining]) =>
    $localize`:@@payroll-engine-deduction-formula:requested ${requested}:REQUESTED:; remaining ${remaining}:REMAINING:`],
  [/^original ([^;]+); recalculated ([^;]+)$/u, ([, original, recalculated]) =>
    $localize`:@@payroll-engine-retroactive-formula:original ${original}:ORIGINAL:; recalculated ${recalculated}:RECALCULATED:`],
  [/^base remuneration − (.+)$/u, ([, amount]) =>
    $localize`:@@payroll-engine-absence-formula:base remuneration − ${amount}:AMOUNT:`],
];

export function engineLabel(value: string): string {
  return labels.get(value)?.() ?? value;
}

export function engineEvidenceText(value: string): string {
  return recordedMessages.get(value)?.() ?? value;
}

export function engineFormula(value: string): string {
  for (const [pattern, translate] of recordedFormulas) {
    const match = pattern.exec(value);
    if (match) return translate(match);
  }
  return value;
}
