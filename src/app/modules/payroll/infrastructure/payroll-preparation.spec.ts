import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Absence, AbsenceFields } from '../../attendance/domain/absence.models';
import { AbsencesApi } from '../../attendance/infrastructure/absences-api.service';
import { SalaryApi } from '../../salary-structure/infrastructure/salary-api.service';
import { ChristmasConfirmation, PayrollPreparation } from '../domain/payroll-preparation.models';
import { normalizeMonthlyRubrics } from '../domain/monthly-rubrics';
import { PayrollApi } from './payroll-api.service';
import { RecordedPaymentsApi } from './recorded-payments-api.service';

describe('Absence and payroll preparation integration', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('uses the recorded-payment endpoints and sends the full reviewed period snapshot', () => {
    const api = TestBed.inject(RecordedPaymentsApi);
    const terms = { paymentDate: '2026-11-30', reference: 'Banco 123', method: 'BANK_TRANSFER' as const };
    const expectedBalances = [{ resultId: 'one', balance: '0.00' }, { resultId: 'two', balance: '25.00' }];
    api.confirm(18, 'period', { ...terms, expectedBalances }, 'period-key').subscribe();
    const confirmation = http.expectOne('/api/v1/payments/recorded/periods/period/confirm');
    expect(confirmation.request.headers.get('X-Company-Id')).toBe('18');
    expect(confirmation.request.body).toEqual({ ...terms, expectedBalances, idempotencyKey: 'period-key' });
    confirmation.flush({ data: {} });

    api.record(18, 'two', { ...terms, amount: '10.00' }, 'payment-key').subscribe();
    const record = http.expectOne('/api/v1/payments/recorded/results/two');
    expect(record.request.body).toEqual({ ...terms, amount: '10.00', idempotencyKey: 'payment-key' });
    record.flush({ data: {} });

    api.reverse(18, 'movement', 'Registo duplicado', 'reversal-key').subscribe();
    const reversal = http.expectOne('/api/v1/payments/recorded/movements/movement/reverse');
    expect(reversal.request.body).toEqual({ reason: 'Registo duplicado', idempotencyKey: 'reversal-key' });
    reversal.flush({ data: {} });
  });

  it('validates overtime evidence and sends monthly rubrics with the company and run version', () => {
    const preparation: PayrollPreparation = { id: 'run', version: 3, status: 'DRAFT', year: 2026, entries: [] };
    const overtime = { id: 'dd198cd8-ec16-4c78-b55c-1ec061170576', code: 'OVERTIME', amount: '1.234,50' };
    expect(normalizeMonthlyRubrics([overtime])).toBeNull();
    const documented = { ...overtime, evidence: '  Authorized overtime  ' };
    expect(normalizeMonthlyRubrics([documented, documented])).toBeNull();
    const rubrics = normalizeMonthlyRubrics([documented])!;
    const api = TestBed.inject(PayrollApi);
    api.saveMonthlyRubrics(18, preparation, 'worker', rubrics).subscribe();
    const request = http.expectOne('/api/v1/payroll/runs/run/preparation/worker/rubrics');
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('X-Company-Id')).toBe('18');
    expect(request.request.body).toEqual({ expectedVersion: 3, rubrics: [
      { ...overtime, amount: '1234.50', evidence: 'Authorized overtime' },
    ] });
    request.flush({ data: preparation });
  });

  it('uses separate scoped operations for recording, approving and setting the payroll effect', () => {
    const api = TestBed.inject(AbsencesApi);
    const fields: AbsenceFields = { startDate: '2026-11-09', endDate: '2026-11-09', duration: '8',
      unit: 'HOURS', reason: 'Documented absence', qualification: 'JUSTIFIED', attachmentIds: [] };
    const absence: Absence = { ...fields, id: 'record', employeeId: 'worker', status: 'PENDING', version: 1, effect: 'UNCONFIRMED' };
    api.save(18, absence.employeeId, fields).subscribe();
    const save = http.expectOne('/api/v1/attendance/absences');
    expect(save.request.headers.get('X-Company-Id')).toBe('18');
    expect(save.request.body).toEqual({ ...fields, employeeId: absence.employeeId });
    save.flush({ data: absence });

    api.decide(18, absence, 'APPROVED').subscribe();
    const approve = http.expectOne('/api/v1/attendance/absences/record/decisions');
    expect(approve.request.body).toEqual({ expectedVersion: 1, status: 'APPROVED' });
    approve.flush({ data: { ...absence, version: 2, status: 'APPROVED' } });

    api.effect(18, { ...absence, version: 2, status: 'APPROVED' }, 'LOSS').subscribe();
    const effect = http.expectOne('/api/v1/attendance/absences/record/effect');
    expect(effect.request.method).toBe('PATCH');
    expect(effect.request.body).toEqual({ expectedVersion: 2, effect: 'LOSS' });
    effect.flush({ data: { ...absence, version: 3, status: 'APPROVED', effect: 'LOSS' } });
  });

  it('sends one scoped write for all recurring allowances and preserves decimal amounts', () => {
    const items = [{ code: 'MEAL', amount: '22000.00', active: true }, { code: 'TRANSPORT', amount: '0.01', active: true }] as const;
    TestBed.inject(SalaryApi).addAllowances(18, 'worker', [...items]).subscribe();
    const request = http.expectOne('/api/v1/salary-structure/employees/worker/allowances');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('X-Company-Id')).toBe('18');
    expect(request.request.body).toEqual({ items });
    request.flush({ data: [] });
  });

  it('keeps the preparation version and worker fingerprints on the individual and batch Christmas shortcuts', () => {
    const api = TestBed.inject(PayrollApi);
    const preparation: PayrollPreparation = { id: 'run', version: 3, status: 'DRAFT', year: 2026, entries: [] };
    const confirmation: ChristmasConfirmation = { employeeId: 'worker', fingerprint: 'a'.repeat(64),
      confirmedMonths: 7, confirmEffectiveService: true };
    api.christmas(18, preparation, 50, '', [confirmation], false).subscribe();
    const individual = http.expectOne('/api/v1/payroll/runs/run/christmas');
    expect(individual.request.body).toEqual({ expectedVersion: 3, percentage: 50, ...confirmation });
    expect(individual.request.headers.get('X-Company-Id')).toBe('18');
    individual.flush({ data: preparation });

    api.christmas(18, preparation, 100, 'Collective agreement', [confirmation], true).subscribe();
    const batch = http.expectOne('/api/v1/payroll/runs/run/christmas/batch');
    expect(batch.request.body).toEqual({ expectedVersion: 3, percentage: 100, foundation: 'Collective agreement', items: [confirmation] });
    batch.flush({ data: preparation });
  });

  it('creates a year and starts collective or individual preparation in the same company', () => {
    const api = TestBed.inject(PayrollApi);
    api.createYear(18, 2026).subscribe();
    const year = http.expectOne('/api/v1/payroll/years');
    expect(year.request.headers.get('X-Company-Id')).toBe('18');
    expect(year.request.body).toEqual({ year: 2026 });
    year.flush({ data: { year: 2026 } });
    for (const worker of [undefined, 'worker']) {
      api.preparePeriod(18, 'period', worker).subscribe();
      const prepare = http.expectOne('/api/v1/payroll/periods/period/preparation');
      expect(prepare.request.headers.get('X-Company-Id')).toBe('18');
      expect(prepare.request.body).toEqual(worker ? { employeeId: worker } : {});
      prepare.flush({ data: { entries: [] } });
    }
  });
});
