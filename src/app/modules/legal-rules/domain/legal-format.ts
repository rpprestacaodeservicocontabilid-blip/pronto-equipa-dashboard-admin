import { LegalCategory } from './legal-navigation';
import { LegalVersion } from './legal.models';

const labels: Readonly<Record<string, string>> = {
  DRAFT: $localize`:@@legal-rules-draft:Draft`,
  IN_REVIEW: $localize`:@@legal-rules-in-review:In review`,
  APPROVED: $localize`:@@legal-rules-approved:Approved`,
  PUBLISHED: $localize`:@@legal-rules-published:Published`,
  RETIRED: $localize`:@@legal-rules-retired:Retired`,
  REJECTED: $localize`:@@legal-rules-rejected:Rejected`,
  LAW: $localize`:@@legal-rules-law:Law`,
  DECREE: $localize`:@@legal-rules-decree:Decree`,
  EXECUTIVE_DECREE: $localize`:@@legal-rules-executive-decree:Executive decree`,
  REGULATION: $localize`:@@legal-rules-regulation:Regulation`,
  OTHER: $localize`:@@legal-rules-other:Other`,
  HALF_UP: $localize`:@@legal-rules-half-up:Half up`,
  HALF_EVEN: $localize`:@@legal-rules-half-even:Half even`,
  PROGRESSIVE: $localize`:@@legal-rules-progressive:Progressive`,
  MARGINAL: $localize`:@@legal-rules-marginal:Marginal`,
  CALENDAR_DAYS: $localize`:@@legal-rules-calendar-days:Calendar days`,
  FIXED_PERIOD_DAYS: $localize`:@@legal-rules-fixed-period-days:Fixed period days`,
  SUCCESS: $localize`:@@legal-rules-success:Success`,
  FAILURE: $localize`:@@legal-rules-failure:Failure`,
  DENIED: $localize`:@@legal-rules-denied:Denied`,
  SCHEDULED: $localize`:@@legal-rules-scheduled:Scheduled`,
  EXPIRED: $localize`:@@legal-rules-expired:Expired`,
  IN_FORCE: $localize`:@@legal-rules-in-force:In force`,
  AMENDS: $localize`:@@legal-rules-amends:Amends`,
  REPEALS: $localize`:@@legal-rules-repeals:Repeals`,
};

export function legalLabel(value: string) {
  return labels[value.toUpperCase()] ?? value.toLowerCase().replaceAll('_', ' ').replace(/^./, initial => initial.toUpperCase());
}

export function legalScope(record: LegalVersion) {
  return record.companyId === null ? $localize`:@@legal-rules-global:Global` : $localize`:@@legal-rules-company:Company #${record.companyId}:INTERPOLATION:`;
}

export function todayInAngola() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts();
  return ['year', 'month', 'day'].map(part => parts.find(value => value.type === part)?.value).join('-');
}

export function effectiveState(record: LegalVersion, today: string) {
  return legalLabel(effectiveStatus(record, today));
}

export function effectiveStatus(record: LegalVersion, today: string) {
  if (record.status !== 'PUBLISHED') return record.status;
  if (record.effectiveFrom > today) return 'SCHEDULED';
  return record.effectiveTo && record.effectiveTo < today ? 'EXPIRED' : 'IN_FORCE';
}

export function safeLegalLink(input: string | undefined | null) {
  if (!input) return null;
  try {
    const url = new URL(input);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function categorySummary(record: LegalVersion, category: LegalCategory): string {
  const rules = record.rules;
  const policy = record.governance;
  switch (category) {
    case 'income-tax': return $localize`:@@legal-rules-brackets:${rules.incomeTaxRules.brackets.length}:INTERPOLATION: brackets · ${legalLabel(rules.incomeTaxRules.calculation)}:INTERPOLATION_1:`;
    case 'social-security': return $localize`:@@legal-rules-worker-employer:Worker ${rules.socialSecurityRules.employeeRate}:INTERPOLATION: · Employer ${rules.socialSecurityRules.employerRate}:INTERPOLATION_1:`;
    case 'working-time': return legalLabel(rules.laborRules.prorationBasis) +
      (rules.laborRules.maximumDailyOvertimeHours ? $localize`:@@legal-rules-max-h-day: · Max ${rules.laborRules.maximumDailyOvertimeHours}:INTERPOLATION: h/day` : '');
    case 'night-holidays': return ($localize`:@@legal-rules-night-work-factors:${Object.keys(rules.laborRules.nightWorkMultipliers ?? {}).length}:INTERPOLATION: night work factors`) +
      (policy?.holidays ? ' · ' + $localize`:@@legal-rules-holiday-policy-recorded:Holiday policy recorded` : '');
    case 'deductions': return rules.deductionRules.maxPercentageOfGross
      ? $localize`:@@legal-rules-gross-limit-factor:Gross limit factor ${rules.deductionRules.maxPercentageOfGross}:INTERPOLATION:` : $localize`:@@legal-rules-general-deduction-policy:General deduction policy`;
    case 'minimum-wage': return policy?.minimumWage ? policy.minimumWage.amount + ' Kz · ' + policy.minimumWage.sector : $localize`:@@legal-rules-awaiting-policy-details:Awaiting policy details`;
    case 'leave-allowances': return policy?.leave ? $localize`:@@legal-rules-days:${policy.leave.annualDays}:INTERPOLATION: days · ${policy.leave.allowanceBasis}:INTERPOLATION_1:` : $localize`:@@legal-rules-awaiting-policy-details:Awaiting policy details`;
    case 'absences': return policy?.absences?.classification ?? $localize`:@@legal-rules-awaiting-policy-details:Awaiting policy details`;
    case 'termination': return policy?.termination?.conditions ?? $localize`:@@legal-rules-awaiting-policy-details:Awaiting policy details`;
  }
}
