import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from '../../../core/api/api-error';

const engineErrors = new Map<string, () => string>([
  ['INVALID_FRACTION', () => $localize`:@@payroll-engine-error-invalid-fraction:The calculation contains an invalid fraction.`],
  ['DIVISION_BY_ZERO', () => $localize`:@@payroll-engine-error-division-by-zero:The calculation attempted to divide by zero.`],
  ['INVALID_MONEY', () => $localize`:@@payroll-engine-error-invalid-money:Enter a valid decimal amount.`],
  ['INVALID_ROUNDING_POLICY', () => $localize`:@@payroll-engine-error-invalid-rounding-policy:Select a supported rounding policy.`],
  ['INVALID_INPUT', () => $localize`:@@payroll-engine-error-invalid-input:The calculation input is invalid or incomplete.`],
  ['INVALID_TENANT', () => $localize`:@@payroll-engine-error-invalid-tenant:Select a valid company for the calculation.`],
  ['CALCULATION_INPUT_HASH_MISMATCH', () => $localize`:@@payroll-engine-error-calculation-input-hash-mismatch:The calculation input failed its integrity check.`],
  ['INVALID_PERIOD', () => $localize`:@@payroll-engine-error-invalid-period:The calculation period is invalid.`],
  ['INVALID_CURRENCY', () => $localize`:@@payroll-engine-error-invalid-currency:This rule set supports amounts in AOA only.`],
  ['INVALID_RULE_SET', () => $localize`:@@payroll-engine-error-invalid-rule-set:The calculation requires a valid, published rule set.`],
  ['RULES_OUT_OF_DATE', () => $localize`:@@payroll-engine-error-rules-out-of-date:The rule set does not cover the calculation period.`],
  ['RULE_ENGINE_INCOMPATIBLE', () => $localize`:@@payroll-engine-error-rule-engine-incompatible:The rule set and engine version are incompatible.`],
  ['ENGINE_VERSION_MISMATCH', () => $localize`:@@payroll-engine-error-rule-engine-incompatible:The rule set and engine version are incompatible.`],
  ['RULE_VERSION_MISMATCH', () => $localize`:@@payroll-engine-error-rule-version-mismatch:The rule set version differs from the calculation input.`],
  ['INVALID_LABOR_RULES', () => $localize`:@@payroll-engine-error-invalid-labor-rules:Check the labour rules used in the calculation.`],
  ['INCOMPLETE_RULE_SET', () => $localize`:@@payroll-engine-error-incomplete-rule-set:The applicable rule set is incomplete.`],
  ['INVALID_RULE_VALUE', () => $localize`:@@payroll-engine-error-invalid-rule-value:One of the rule values is invalid.`],
  ['INVALID_CONTRIBUTION_BASE', () => $localize`:@@payroll-engine-error-invalid-contribution-base:The contribution base configuration is invalid.`],
  ['INVALID_TAX_RULES', () => $localize`:@@payroll-engine-error-invalid-tax-rules:Check the income tax calculation rules.`],
  ['INVALID_TAX_BRACKETS', () => $localize`:@@payroll-engine-error-invalid-tax-brackets:The income tax brackets are invalid.`],
  ['INCOMPLETE_TAX_BRACKETS', () => $localize`:@@payroll-engine-error-incomplete-tax-brackets:The income tax brackets are incomplete.`],
  ['INVALID_SALARY_SEGMENT', () => $localize`:@@payroll-engine-error-invalid-salary-segment:An effective salary period is invalid.`],
  ['INVALID_SALARY', () => $localize`:@@payroll-engine-error-invalid-salary:Base salary must be zero or greater.`],
  ['INVALID_COMPONENT', () => $localize`:@@payroll-engine-error-invalid-component:Check the type and amount of each salary component.`],
  ['INVALID_COMPONENT_FREQUENCY', () => $localize`:@@payroll-engine-error-invalid-component-frequency:A salary component has an unsupported frequency.`],
  ['ONE_TIME_COMPONENT_REQUIRES_EVENT', () => $localize`:@@payroll-engine-error-one-time-component-requires-event:A one-time salary component requires a payroll event.`],
  ['DUPLICATE_COMPONENT', () => $localize`:@@payroll-engine-error-duplicate-component:A salary component appears more than once.`],
  ['MISSING_SALARY', () => $localize`:@@payroll-engine-error-missing-salary:The calculation is missing effective salary data.`],
  ['OVERLAPPING_SALARY_SEGMENTS', () => $localize`:@@payroll-engine-error-overlapping-salary-segments:Effective salary periods overlap.`],
  ['INVALID_ATTENDANCE', () => $localize`:@@payroll-engine-error-invalid-attendance:Check the attendance data and dates used in the calculation.`],
  ['INVALID_ATTENDANCE_DATE', () => $localize`:@@payroll-engine-error-invalid-attendance:Check the attendance data and dates used in the calculation.`],
  ['INVALID_DEDUCTION', () => $localize`:@@payroll-engine-error-invalid-deduction:The deduction configuration is invalid.`],
  ['RULE_SET_HASH_MISMATCH', () => $localize`:@@payroll-engine-error-rule-set-hash-mismatch:The rule set failed its integrity check.`],
  ['DUPLICATE_RULE_CODE', () => $localize`:@@payroll-engine-error-duplicate-rule-code:Calculation rule codes must be unique.`],
  ['RULE_DEPENDENCY_MISSING', () => $localize`:@@payroll-engine-error-rule-dependency-missing:A required calculation rule is missing.`],
  ['RULE_DEPENDENCY_CYCLE', () => $localize`:@@payroll-engine-error-rule-dependency-cycle:The calculation rules contain a circular dependency.`],
  ['RULE_LIMIT_EXCEEDED', () => $localize`:@@payroll-engine-error-rule-limit-exceeded:The rule expression exceeds the complexity limit.`],
  ['INVALID_RULE_EXPRESSION', () => $localize`:@@payroll-engine-error-invalid-rule-expression:The calculation rule expression is invalid.`],
  ['RULE_LOOKUP_MISSING', () => $localize`:@@payroll-engine-error-rule-lookup-missing:A value required by the calculation rule is missing.`],
  ['UNSUPPORTED_RULE_OPERATION', () => $localize`:@@payroll-engine-error-unsupported-rule-operation:A calculation rule uses an unsupported operation.`],
  ['ABSENCE_EXCEEDS_EARNINGS', () => $localize`:@@payroll-engine-error-absence-exceeds-earnings:The absence adjustment exceeds the salary earned for the period.`],
  ['DAILY_OVERTIME_LIMIT_EXCEEDED', () => $localize`:@@payroll-engine-error-daily-overtime-limit-exceeded:Overtime exceeds the daily limit configured in the rules.`],
  ['UNAUTHORIZED_OVERTIME', () => $localize`:@@payroll-engine-error-unauthorized-overtime:Authorize the overtime before calculating it.`],
  ['OVERTIME_RULE_MISSING', () => $localize`:@@payroll-engine-error-overtime-rule-missing:The rule set lacks a multiplier for this overtime category.`],
  ['NIGHT_WORK_RULE_MISSING', () => $localize`:@@payroll-engine-error-night-work-rule-missing:The rule set lacks a night work multiplier.`],
  ['NEGATIVE_NET_PAY', () => $localize`:@@payroll-engine-error-negative-net-pay:The resulting net pay is negative.`],
  ['ORIGINAL_RESULT_REQUIRED', () => $localize`:@@payroll-engine-error-original-result-required:Select the original payroll result for the retroactive calculation.`],
  ['ORIGINAL_RESULT_MISMATCH', () => $localize`:@@payroll-engine-error-original-result-mismatch:The original payroll result is incompatible with this calculation.`],
  ['ORIGINAL_RESULT_HASH_MISMATCH', () => $localize`:@@payroll-engine-error-original-result-hash-mismatch:The original payroll result failed its integrity check.`],
  ['RECONCILIATION_FAILED', () => $localize`:@@payroll-engine-error-reconciliation-failed:The calculated totals do not reconcile with the payroll lines.`],
]);

export function engineErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const code = error.error?.error?.code ?? error.error?.code;
    const known = typeof code === 'string' ? engineErrors.get(code) : undefined;
    if (known) return known();
    switch (error.status) {
      case 0:
      case 403:
      case 429: return apiErrorMessage(error);
      case 401: return $localize`:@@payroll-engine-sign-in-again-to-continue:Sign in again to continue.`;
      case 404: return $localize`:@@payroll-engine-the-requested-payroll-record-could-not-be-found:The requested payroll record could not be found.`;
      case 400:
      case 422: return $localize`:@@payroll-engine-check-the-calculation-details-and-try-again:Check the calculation details and try again.`;
      case 409: return $localize`:@@payroll-engine-the-payroll-record-has-changed-or-conflicts-with-the-current-operation-refresh-and-try-again:The payroll record has changed or conflicts with the current operation. Refresh and try again.`;
    }
  }
  return $localize`:@@payroll-engine-could-not-complete-the-payroll-engine-operation-try-again:Could not complete the payroll engine operation. Try again.`;
}
