import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, map, of, switchMap } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { EmployeeLookupComponent } from '../../employees/presentation/employee-lookup.component';
import { centsAmount, isPayrollId, payrollCents, payrollDate, payrollMoney } from '../../payroll/domain/payroll-format';
import { payrollFileDownload } from '../../payroll/presentation/payroll-file';
import { CessationApi, CessationContext, CessationKey, CessationPreparation, CreditType, FiscalMemory, GrossInput, NetInput } from '../infrastructure/cessation-api';
import { fiscalChecks, fiscalExclusions, grossAmounts, grossChecks, reasons } from './cessation-labels';

const emptyGross = (): GrossInput => ({
  reason: '', effectiveMonths: 0, documentationBasis: '', documents: [], confirmations: {},
  vacation: { vestedDays: '0', proportionalDays: '0', dailyValue: '0', dailyValueBasis: '' },
  vacationGratuity: { percentage: '50', paid: '0' }, christmasGratuity: { percentage: '50', paid: '0' },
  unpaidGrossWages: '0', otherCredits: '0', noticeToWorker: '0', employerCredit: '0', agreementAmount: '',
});

@Component({
  selector: 'app-cessation-workspace', standalone: true, imports: [FormsModule, ComponentCardComponent, EmployeeLookupComponent],
  templateUrl: './cessation-workspace.component.html',
})
export class CessationWorkspaceComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(CessationApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly file = payrollFileDownload();
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly current = signal<CessationContext | null>(null);
  protected readonly saved = signal<CessationPreparation | null>(null);
  protected readonly preview = signal<{ revision: number; fiscalMemory: FiscalMemory; input: NetInput } | null>(null);
  protected readonly grossConfirmed = signal(false);
  protected readonly money = (amount: string) => payrollMoney(amount, 'AOA');
  protected readonly date = payrollDate;
  protected readonly reasons = reasons;
  protected readonly grossChecks = grossChecks;
  protected readonly grossAmounts = grossAmounts;
  protected readonly fiscalChecks = fiscalChecks;
  protected readonly fiscalExclusions = fiscalExclusions;
  protected readonly gratifications = [
    { key: 'vacationGratuity', label: $localize`:@@cessation-vacation-gratuity:Vacation gratuity` },
    { key: 'christmasGratuity', label: $localize`:@@cessation-christmas-gratuity:Christmas gratuity` },
  ] as const;
  protected employeeId = '';
  protected endDate = '';
  protected gross = emptyGross();
  protected documentaryReferences = '';
  protected fiscalMonth = '';
  protected regime: 'GENERAL' | 'RETIRED' = 'GENERAL';
  protected fiscalConfirmed: Record<string, boolean> = {};
  protected exceptions: Record<string, boolean> = {};
  protected unpaidWagesEvidence = '';
  protected creditType: CreditType = 'NONE';
  protected creditEvidence = '';
  protected deductions = '0';
  protected authorization = '';

  protected keyChanged() {
    this.current.set(null); this.saved.set(null); this.grossConfirmed.set(false); this.preview.set(null); this.error.set(''); this.notice.set('');
  }

  protected load() {
    if (this.busy() || !isPayrollId(this.employeeId) || !/^\d{4}-\d{2}-\d{2}$/.test(this.endDate)) return;
    this.keyChanged();
    const key = { employeeId: this.employeeId, endDate: this.endDate };
    const company = this.context().company.id;
    this.run(this.api.context(company, key).pipe(switchMap(current => current.revision
      ? this.api.get(company, key).pipe(map(data => ({ current, saved: data.preparation })))
      : of({ current, saved: null }))), ({ current, saved }) => {
      this.current.set(current);
      this.saved.set(saved);
      this.gross = saved ? { ...structuredClone(saved.input), confirmations: {} } : emptyGross();
      this.documentaryReferences = saved?.input.documents.join('\n') ?? '';
      this.initFiscal(current, saved?.fiscalMemory?.input);
      if (saved) this.notice.set($localize`:@@cessation-reconfirm:Confirm the recovered information and save a new gross calculation before recalculating the net amount.`);
    });
  }

  protected invalidateGross() { this.grossConfirmed.set(false); this.preview.set(null); }
  protected invalidateNet() { this.preview.set(null); }

  protected saveGross(key: CessationContext) {
    if (this.busy() || !this.matches(key)) return;
    const input = this.grossInput(key);
    if (!input) return;
    const previousFiscalInput = this.saved()?.fiscalMemory?.input;
    this.run(this.api.saveGross(this.context().company.id, key, key.revision, key.sources, input), ({ preparation }) => {
      this.saved.set(preparation); this.current.set({ ...key, revision: preparation.revision });
      this.preview.set(null); this.grossConfirmed.set(true); this.initFiscal(key, previousFiscalInput);
      this.notice.set($localize`:@@cessation-gross-saved:Gross calculation saved.`);
    });
  }

  protected previewNet(key: CessationContext) {
    if (this.busy() || !this.matches(key) || !this.grossConfirmed()) return;
    const input = this.netInput();
    if (!input) return;
    this.run(this.api.preview(this.context().company.id, key, key.revision, input), result => {
      this.preview.set({ ...result, input });
    });
  }

  protected saveNet(key: CessationContext) {
    const preview = this.preview();
    if (!preview || this.busy() || !this.matches(key) || !this.grossConfirmed() || preview.revision !== key.revision) return;
    this.run(this.api.saveNet(this.context().company.id, key, preview.revision, preview.input, preview.fiscalMemory.calculationHash), ({ preparation }) => {
      this.saved.set(preparation); this.current.set({ ...key, revision: preparation.revision }); this.preview.set(null);
      this.notice.set($localize`:@@cessation-net-saved:Net calculation saved.`);
    });
  }

  protected pdf(key: CessationContext, preparation: CessationPreparation) {
    if (!this.matches(key) || preparation.kind !== 'NET_CESSATION' || key.revision !== preparation.revision) return;
    this.file.download(this.api.pdf(this.context().company.id, key, preparation.revision), `cessacao-${key.endDate}-r${preparation.revision}.pdf`);
  }

  protected employerCost(data: FiscalMemory) { return centsAmount(payrollCents(data.result.gross) + payrollCents(data.result.current.inssEmployer)); }

  private matches(key: CessationKey) { return this.employeeId === key.employeeId && this.endDate === key.endDate; }

  private initFiscal(key: CessationKey, prior?: NetInput) {
    this.fiscalMonth = prior?.month ?? key.endDate.slice(0, 7);
    this.regime = prior?.regime ?? 'GENERAL'; this.fiscalConfirmed = {}; this.exceptions = {};
    this.unpaidWagesEvidence = prior?.unpaidWagesEvidence ?? ''; this.creditEvidence = prior?.otherCredits.evidence ?? '';
    this.creditType = prior?.otherCredits.type ?? 'NONE'; this.deductions = prior?.otherDeductions.amount ?? '0';
    this.authorization = prior?.otherDeductions.authorization ?? '';
  }

  private grossInput(key: CessationContext): GrossInput | null {
    const form = this.gross;
    const documents = this.documentaryReferences.split('\n').map(value => value.trim()).filter(Boolean);
    const amounts = grossAmounts.map(field => normalizeCalculationAmount(form[field.key]));
    const vestedDays = normalizeCalculationAmount(form.vacation.vestedDays, 6);
    const proportionalDays = normalizeCalculationAmount(form.vacation.proportionalDays, 6);
    const dailyValue = normalizeCalculationAmount(form.vacation.dailyValue);
    const agreement = form.reason === 'WRITTEN_AGREEMENT' ? normalizeCalculationAmount(form.agreementAmount ?? '') : undefined;
    const dailyValueBasis = form.vacation.dailyValueBasis?.trim();
    const [vacation, christmas] = this.gratifications.map(({ key }) => ({
      percentage: normalizeCalculationAmount(form[key].percentage, 5), paid: normalizeCalculationAmount(form[key].paid),
    }));
    if (!form.reason || !grossChecks.every(check => form.confirmations[check.key]) || !Number.isInteger(form.effectiveMonths) ||
        form.effectiveMonths < 0 || form.effectiveMonths > key.service.maxEffectiveMonths || form.documentationBasis.trim().length < 10 ||
        !documents.length || documents.length > 50 || documents.some(value => value.length > 500) || amounts.some(value => value === null) ||
        vestedDays === null || proportionalDays === null || dailyValue === null || agreement === null ||
        ((vestedDays !== '0.00' || proportionalDays !== '0.00') && (dailyValue === '0.00' || (dailyValueBasis?.length ?? 0) < 10)) ||
        !vacation.paid || !christmas.paid || !vacation.percentage || !christmas.percentage ||
        ![vacation.percentage, christmas.percentage].every(value => Number(value) >= 50 && Number(value) <= 10000)) {
      this.error.set($localize`:@@cessation-invalid-gross:Check the confirmations, references, months and amounts before saving.`);
      return null;
    }
    return {
      reason: form.reason, effectiveMonths: form.effectiveMonths, documentationBasis: form.documentationBasis.trim(), documents,
      confirmations: Object.fromEntries(grossChecks.map(check => [check.key, true])),
      vacation: { vestedDays, proportionalDays, dailyValue, ...(dailyValueBasis ? { dailyValueBasis } : {}) },
      vacationGratuity: { paid: vacation.paid, percentage: vacation.percentage },
      christmasGratuity: { paid: christmas.paid, percentage: christmas.percentage },
      unpaidGrossWages: amounts[0]!, otherCredits: amounts[1]!, noticeToWorker: amounts[2]!, employerCredit: amounts[3]!,
      ...(agreement === undefined ? {} : { agreementAmount: agreement }),
    };
  }

  private netInput(): NetInput | null {
    const saved = this.saved();
    const amount = normalizeCalculationAmount(this.deductions);
    const evidence = this.creditEvidence.trim();
    if (!saved || !/^2026-(0[1-9]|1[0-2])$/.test(this.fiscalMonth) || !fiscalChecks.every(check => this.fiscalConfirmed[check.key]) ||
        fiscalExclusions.some(check => this.exceptions[check.key]) || (saved.result.otherCredits === '0.00') !== (this.creditType === 'NONE') ||
        (this.creditType === 'DOCUMENTED_TRAVEL_REIMBURSEMENT' && evidence.length < 10) ||
        (saved.result.unpaidGrossWages !== '0.00' && !this.unpaidWagesEvidence.trim()) ||
        amount === null || (amount !== '0.00' && !this.authorization.trim())) {
      this.error.set($localize`:@@cessation-invalid-net:Check the 2026 tax month, confirmations, exclusions and supporting evidence.`);
      return null;
    }
    return {
      month: this.fiscalMonth, taxTreatment: 'NORMAL_GROUP_A', regime: this.regime,
      confirmations: Object.fromEntries(fiscalChecks.map(check => [check.key, true])),
      excludedCases: Object.fromEntries(fiscalExclusions.map(check => [check.key, false])),
      otherCredits: { type: this.creditType, ...(this.creditType === 'DOCUMENTED_TRAVEL_REIMBURSEMENT' ? { evidence } : {}) },
      otherDeductions: { amount, ...(this.authorization.trim() ? { authorization: this.authorization.trim() } : {}) },
      ...(this.unpaidWagesEvidence.trim() ? { unpaidWagesEvidence: this.unpaidWagesEvidence.trim() } : {}),
    };
  }

  private run<T>(request: Observable<T>, success: (data: T) => void) {
    this.busy.set(true); this.error.set(''); this.notice.set('');
    request.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)))
      .subscribe({ next: success, error: error => this.error.set(apiErrorMessage(error)) });
  }
}
