import { Component, DestroyRef, Input, LOCALE_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { engineErrorMessage } from './engine-error';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { createPayrollMoneyFormatter } from '../../payroll/domain/payroll-format';
import { EngineSimulation } from '../domain/engine.models';
import { MonthlySimulation, PayrollEngineApi } from '../infrastructure/payroll-engine-api.service';
import { EngineEvidenceComponent } from './engine-evidence.component';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { normalizeMonthlyRubrics } from '../../payroll/domain/monthly-rubrics';
import { MonthlyRubricsComponent } from '../../payroll/presentation/monthly-rubrics.component';
import { DaytimeOvertimeComponent } from './daytime-overtime.component';

export const MONTHLY_SAMPLE = { month: '2026-11', baseSalary: '300000.00', regime: 'GENERAL', rubrics: [] } as const;

@Component({
  selector: 'app-engine-simulation',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent, EngineEvidenceComponent, MonthlyRubricsComponent, DaytimeOvertimeComponent],
  templateUrl: './engine-simulation.component.html',
})
export class EngineSimulationComponent {
  @Input({ required: true }) companyId!: number;
  private readonly api = inject(PayrollEngineApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly money = createPayrollMoneyFormatter(inject(LOCALE_ID));
  protected readonly calculating = $localize`:@@payroll-engine-calculating:Calculating…`;
  protected readonly runSimulation = $localize`:@@payroll-engine-run-simulation:Run simulation`;
  protected readonly working = signal(false);
  protected readonly error = signal('');
  protected readonly result = signal<EngineSimulation | null>(null);
  protected scenario: MonthlySimulation = { ...MONTHLY_SAMPLE, rubrics: [] };

  protected change<K extends keyof MonthlySimulation>(field: K, value: MonthlySimulation[K]) {
    this.scenario[field] = value;
    this.result.set(null);
    this.error.set('');
  }

  protected reset() {
    this.scenario = { ...MONTHLY_SAMPLE, rubrics: [] };
    this.result.set(null);
    this.error.set('');
  }

  protected run() {
    if (this.working()) return;
    const baseSalary = normalizeCalculationAmount(this.scenario.baseSalary);
    const rubrics = normalizeMonthlyRubrics(this.scenario.rubrics, true);
    if (baseSalary === null || rubrics === null || !/^2026-(0[1-9]|1[0-2])$/.test(this.scenario.month)) {
      this.error.set($localize`:@@payroll-engine-invalid-monthly-scenario:Choose a month in 2026 and check the rubrics. Amounts must be non-negative, with up to 12 whole digits and two decimal places.`);
      return;
    }
    this.error.set('');
    this.result.set(null);
    this.working.set(true);
    this.api.simulate(this.companyId, { ...this.scenario, baseSalary, rubrics }).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.working.set(false)),
    ).subscribe({
      next: result => this.result.set(result),
      error: error => this.error.set(engineErrorMessage(error)),
    });
  }
}
