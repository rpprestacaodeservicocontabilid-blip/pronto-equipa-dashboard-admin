import { Component, computed, DestroyRef, inject, Input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { downloadWorkbook } from '../../../shared/utils/report-documents';
import { payrollMoney } from '../../payroll/domain/payroll-format';
import { payrollQuery } from '../../payroll/presentation/payroll-ui';
import { compareVersions } from '../domain/legal-comparison';
import { legalScope } from '../domain/legal-format';
import { IMPACT_METRICS, ImpactMetric, ImpactResult } from '../domain/legal.models';
import { LegalRulesApi } from '../infrastructure/legal-rules-api.service';

@Component({
  selector: 'app-legal-analysis', standalone: true, imports: [FormsModule, ComponentCardComponent],
  templateUrl: './legal-analysis.component.html',
})
export class LegalAnalysisComponent {
  protected readonly configureImpactSimulation = $localize`:@@legal-rules-configure-impact-simulation:Configure impact simulation`;
  protected readonly compareLegalRuleVersions = $localize`:@@legal-rules-compare-legal-rule-versions:Compare legal rule versions`;
  protected readonly compareThePayrollEngineResultsForFictionalSalariesUnderTwoRuleVe = $localize`:@@legal-rules-compare-the-payroll-engine-results-for-fictional-salaries-under-two-rule-ve:Compare the payroll engine results for fictional salaries under two rule versions.`;
  protected readonly compareEffectiveDatesSourcesAndRuleParametersSideBySide = $localize`:@@legal-rules-compare-effective-dates-sources-and-rule-parameters-side-by-side:Compare effective dates, sources and rule parameters side by side.`;
  protected readonly calculating = $localize`:@@legal-rules-calculating:Calculating…`;
  protected readonly runSimulation = $localize`:@@legal-rules-run-simulation:Run simulation`;
  protected payrollEngineLabel(value: string | number) { return $localize`:@@legal-rules-payroll-engine:Payroll engine ${value}:INTERPOLATION:`; }

  @Input() impact = false;
  private readonly api = inject(LegalRulesApi);
  private readonly destroy = inject(DestroyRef);
  private readonly refresh = signal(0);
  protected readonly versions = payrollQuery(this.refresh, () => this.api.versions());
  protected readonly left = signal('');
  protected readonly right = signal('');
  protected readonly result = signal<ImpactResult | null>(null);
  protected readonly working = signal(false);
  protected readonly error = signal('');
  protected readonly money = payrollMoney;
  protected readonly scope = legalScope;
  protected readonly metrics = IMPACT_METRICS;
  protected readonly captions: Record<ImpactMetric, string> = {
    incomeTax: $localize`:@@legal-rules-income-tax-irt:Income tax (IRT)`,
    employeeSocialSecurity: $localize`:@@legal-rules-worker-inss:Worker INSS`,
    employerSocialSecurity: $localize`:@@legal-rules-employer-inss:Employer INSS`,
    netAmount: $localize`:@@legal-rules-net-pay:Net pay`,
    totalEmployerCost: $localize`:@@legal-rules-total-employer-cost:Total employer cost`,
  };
  protected baselineMonth = '';
  protected proposalMonth = '';
  protected salaryList = '';
  private readonly selected = computed(() => {
    const result = this.versions();
    const rows = result && 'data' in result ? result.data : [];
    return { baseline: rows.find(row => row.id === this.left()), proposal: rows.find(row => row.id === this.right()) };
  });
  protected readonly difference = computed(() => {
    const {baseline, proposal} = this.selected();
    return baseline && proposal && baseline.id !== proposal.id ? compareVersions(baseline, proposal) : null;
  });
  protected reload() { this.refresh.update(value => value + 1); }
  protected clear() { this.result.set(null); this.error.set(''); }

  protected change(id: string, side: 'left' | 'right') {
    if (side === 'left') this.left.set(id); else this.right.set(id);
    const selected = this.selected();
    if (side === 'left') this.baselineMonth = selected.baseline?.effectiveFrom.slice(0, 7) ?? '';
    else this.proposalMonth = selected.proposal?.effectiveFrom.slice(0, 7) ?? '';
    this.clear();
  }

  protected run() {
    if (this.working()) return;
    const { baseline, proposal } = this.selected();
    const salaries = this.salaryList.split(/[;\n]+/).map(item => item.trim().replace(',', '.')).filter(Boolean);
    this.clear();
    if (!baseline || !proposal || baseline.id === proposal.id || baseline.companyId !== proposal.companyId) {
      this.error.set($localize`:@@legal-rules-choose-two-different-versions-for-the-same-scope:Choose two different versions for the same scope.`);
      return;
    }
    if (!this.baselineMonth || !this.proposalMonth || !salaries.length || salaries.length > 25 ||
      salaries.some(salary => !/^(0|[1-9]\d{0,11})(\.\d{1,6})?$/.test(salary))) {
      this.error.set($localize`:@@legal-rules-enter-both-months-and-1-to-25-fictional-salaries-separate-the-amounts-with:Enter both months and 1 to 25 fictional salaries. Separate the amounts with new lines or semicolons.`);
      return;
    }
    this.working.set(true);
    this.api.impact({ baselineId: baseline.id, proposalId: proposal.id, baselineMonth: this.baselineMonth, proposalMonth: this.proposalMonth, salaries }).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.working.set(false)),
    ).subscribe({ next: result => this.result.set(result), error: error => this.error.set(apiErrorMessage(error)) });
  }

  protected export() {
    const result = this.result();
    const { baseline, proposal } = this.selected();
    if (!result || !baseline || !proposal) return;
    const description = baseline.ruleSetId + ' ' + baseline.version + ' (' + this.baselineMonth + ') → ' +
      proposal.ruleSetId + ' ' + proposal.version + ' (' + this.proposalMonth + ')';
    downloadWorkbook('legal-impact', {
      title: $localize`:@@legal-rules-regulatory-impact-simulation:Regulatory impact simulation · ${description}:INTERPOLATION:`, company: 'PRONTOEQUIPAS · ' + $localize`:@@legal-rules-payroll-engine:Payroll engine ${result.engineVersion}:INTERPOLATION:`,
      headings: [$localize`:@@legal-rules-fictional-salary-aoa:Fictional salary (AOA)`, $localize`:@@legal-rules-metric:Metric`, $localize`:@@legal-rules-baseline-aoa:Baseline (AOA)`, $localize`:@@legal-rules-proposal-aoa:Proposal (AOA)`, $localize`:@@legal-rules-difference-aoa:Difference (AOA)`],
      rows: result.rows.flatMap(row => IMPACT_METRICS.map(metric => [row.salary, this.captions[metric], row.baseline[metric], row.proposal[metric], row.difference[metric]])),
    });
  }
}
