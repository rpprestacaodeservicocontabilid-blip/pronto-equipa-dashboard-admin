import { luandaDateKey } from '../../../shared/utils/business-date';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { centsAmount, payrollCents, payrollDate } from '../../payroll/domain/payroll-format';
import { normalizeScenario, SAMPLE_SCENARIO } from './engine.models';

describe('Payroll input and result conventions', () => {
  it('normalizes valid Kz amounts without rounding or floating point', () => {
    expect(normalizeCalculationAmount('1.234,50 Kz')).toBe('1234.50');
    expect(normalizeCalculationAmount('12\u202f345,6')).toBe('12345.60');
    expect(normalizeCalculationAmount('999999999999.99')).toBe('999999999999.99');
    expect(normalizeCalculationAmount('0')).toBe('0.00');
  });

  it('rejects excess precision, overflow and negative values before requesting a simulation', () => {
    for (const value of ['1.234', '0,001', '999.999,999', '1000000000000', '-1', '1e4', '', '1 2']) {
      expect(normalizeScenario({ ...SAMPLE_SCENARIO, deduction: value })).withContext(value).toBeNull();
    }
    expect(normalizeScenario({ ...SAMPLE_SCENARIO, month: '2026-13' })).toBeNull();
  });

  it('keeps signed results and zero exact, and rejects malformed results', () => {
    expect(centsAmount(payrollCents('-9007199254740993.01'))).toBe('-9007199254740993.01');
    expect(centsAmount(payrollCents('0.00'))).toBe('0.00');
    expect(() => payrollCents('0.001')).toThrowError();
    expect(() => payrollCents('')).toThrowError();
  });

  it('uses the Luanda calendar at the month boundary and preserves calendar dates', () => {
    const boundary = '2026-11-30T23:15:00.000Z';
    expect(luandaDateKey(new Date(boundary))).toBe('2026-12-01');
    expect(payrollDate(boundary)).toBe('01/12/2026');
    expect(payrollDate('2026-11-30')).toBe('30/11/2026');
    expect(payrollDate('2026-02-30')).toBe('—');
  });
});
