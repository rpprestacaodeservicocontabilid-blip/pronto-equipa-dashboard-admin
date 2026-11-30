import { amount, jsonConfig, percent } from '../domain/salary-format';
import { Override, PayInput } from '../domain/salary.models';
import { Field, Values, choose, currency, currencyValue, effectiveFrom, identity, string } from './salary-form';

export const employeeField = identity('employeeId', $localize`:@@salary-structure-employee-id:Employee ID`, 'employee');
export const reasonField: Field = { key: 'reason', label: $localize`:@@salary-structure-reason:Reason`, kind: 'textarea', required: true, max: 2000 };
export const overrideFields: Field[] = [
  identity('componentVersionId', $localize`:@@salary-structure-component-version-id:Component version ID`, 'component'),
  { key: 'amount', label: $localize`:@@salary-structure-amount-override:Amount override`, kind: 'amount', max: 19 },
  { key: 'sourceReference', label: $localize`:@@salary-structure-authorized-source-reference:Authorized source reference`, max: 200 },
  { key: 'percentage', label: $localize`:@@salary-structure-percentage-override:Percentage override`, kind: 'amount', max: 8 },
  choose('condition', $localize`:@@salary-structure-conditional-component:Conditional component`, ['DEFAULT', 'ENABLED', 'DISABLED']),
];
export const payFields = (initial?: Partial<PayInput>, structureRequired = true): Field[] => [
  { ...identity('structureVersionId', $localize`:@@salary-structure-structure-version-id:Structure version ID`, 'structure', initial?.structureVersionId), required: structureRequired },
  { key: 'baseSalary', label: $localize`:@@salary-structure-base-salary:Base salary`, kind: 'amount', max: 19, required: true, initial: String(initial?.baseSalary ?? '') },
  currency(initial?.currency),
];
export const payDate = () => effectiveFrom();

export function payInput(values: Values, rows: Values[]): PayInput {
  const ids = new Set<string>();
  const components: Override[] = rows.map(row => {
    const componentVersionId = string(row, 'componentVersionId').toLowerCase();
    if (ids.has(componentVersionId)) throw new Error($localize`:@@salary-structure-unique-component:Each component version can be selected once.`);
    ids.add(componentVersionId);
    const value = string(row, 'amount');
    const percentage = string(row, 'percentage');
    const condition = string(row, 'condition');
    const config = jsonConfig(string(row, 'originalConfig'));
    delete config['percentage'];
    delete config['enabled'];
    return { componentVersionId, amount: value ? amount(value) : undefined, sourceReference: string(row, 'sourceReference') || undefined,
      calculationConfig: { ...config, ...(percentage ? { percentage: percent(percentage) } : {}),
        ...(condition === 'ENABLED' || condition === 'DISABLED' ? { enabled: condition === 'ENABLED' } : {}) } };
  });
  return { structureVersionId: string(values, 'structureVersionId'), baseSalary: amount(string(values, 'baseSalary'), true),
    currency: currencyValue(values), components };
}
