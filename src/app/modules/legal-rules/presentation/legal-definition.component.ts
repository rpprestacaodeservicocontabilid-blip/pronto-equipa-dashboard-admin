import { NgTemplateOutlet } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ROUNDING_MODES } from '../../payroll-engine/domain/engine.models';
import { LegalDraft } from '../domain/legal-draft';
import { LegalCategory } from '../domain/legal-navigation';

@Component({
  selector: 'app-legal-definition', standalone: true,
  imports: [FormsModule, NgTemplateOutlet], templateUrl: './legal-definition.component.html',
})
export class LegalDefinitionComponent {
  protected readonly overtimeFactors = $localize`:@@legal-rules-overtime-factors:Overtime factors`;
  protected readonly nightWorkFactors = $localize`:@@legal-rules-night-work-factors-2:Night work factors`;
  protected lowerBoundLabel(value: string | number) { return $localize`:@@legal-rules-lower-bound-2:Lower bound ${value}:INTERPOLATION:`; }
  protected upperBoundLabel(value: string | number) { return $localize`:@@legal-rules-upper-bound-2:Upper bound ${value}:INTERPOLATION:`; }
  protected rateFactorLabel(value: string | number) { return $localize`:@@legal-rules-rate-factor-2:Rate factor ${value}:INTERPOLATION:`; }
  protected deductionLabel(value: string | number) { return $localize`:@@legal-rules-deduction-2:Deduction ${value}:INTERPOLATION:`; }
  protected removeBracketLabel(value: string | number) { return $localize`:@@legal-rules-remove-bracket:Remove bracket ${value}:INTERPOLATION:`; }

  @Input({ required: true }) draft!: LegalDraft;
  @Input({ required: true }) category!: 'general' | LegalCategory;
  @Input() editable = false;
  @Input() creating = false;
  protected readonly modes = ROUNDING_MODES;
  protected readonly taxError = LegalDraft.checkBrackets;
}
