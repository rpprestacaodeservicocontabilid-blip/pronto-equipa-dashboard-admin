import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, Input, LOCALE_ID, signal } from '@angular/core';
import { createPayrollMoneyFormatter } from '../../payroll/domain/payroll-format';
import { engineEvidenceText, engineFormula, engineLabel } from './engine-display';
import { EngineEvidence, ROUNDING_MODES } from '../domain/engine.models';

@Component({
  selector: 'app-engine-evidence',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './engine-evidence.component.html',
})
export class EngineEvidenceComponent {
  private readonly value = signal<EngineEvidence | null>(null);
  @Input({ alias: 'evidence', required: true }) set evidenceValue(value: EngineEvidence) {
    this.value.set(value);
  }
  protected readonly evidence = this.value.asReadonly();
  protected readonly money = createPayrollMoneyFormatter(inject(LOCALE_ID));
  protected readonly label = engineLabel;
  protected readonly evidenceText = engineEvidenceText;
  protected readonly formula = engineFormula;
  protected readonly rounding = computed(() => {
    const policy = this.evidence()?.trace.roundingPolicy;
    if (!policy) return '';
    return ROUNDING_MODES.find(mode => mode.id === policy.mode)?.label ?? policy.mode;
  });
}
