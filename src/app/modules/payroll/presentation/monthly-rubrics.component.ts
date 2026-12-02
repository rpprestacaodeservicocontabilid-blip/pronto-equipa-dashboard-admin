import { Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MonthlyRubric, monthlyRubricLabels } from '../domain/monthly-rubrics';

@Component({
  selector: 'app-monthly-rubrics',
  standalone: true,
  imports: [FormsModule],
  template: `
    <fieldset class="space-y-3" [disabled]="disabled()">
      <legend class="font-semibold" i18n="@@payroll-monthly-rubric-list">Monthly rubrics</legend>
      @for (row of rows(); track row.id; let index = $index) {
        <div class="flex flex-wrap items-end gap-3">
          <label class="field"><ng-container i18n="@@payroll-monthly-rubric-code">Rubric</ng-container>
            <select class="control" [ngModel]="row.code" [ngModelOptions]="{standalone: true}" (ngModelChange)="change(index, {code: $event})">
              @for (option of options(); track option[0]) { <option [value]="option[0]">{{ option[1] }}</option> }
            </select>
          </label>
          <label class="field"><ng-container i18n="@@payroll-monthly-rubric-amount">Amount (Kz)</ng-container>
            <input class="control" inputmode="decimal" maxlength="25" [ngModel]="row.amount" [ngModelOptions]="{standalone: true}" (ngModelChange)="change(index, {amount: $event})" />
          </label>
          <label class="field flex-1"><ng-container i18n="@@payroll-monthly-rubric-evidence">Calculation evidence or qualification</ng-container>
            <input class="control" maxlength="1000" [ngModel]="row.evidence ?? ''" [ngModelOptions]="{standalone: true}" (ngModelChange)="change(index, {evidence: $event})" />
          </label>
          <button class="action" type="button" (click)="remove(index)" i18n="@@payroll-remove-monthly-rubric">Remove rubric</button>
        </div>
      }
      <p class="text-sm text-gray-600 dark:text-gray-400" i18n="@@payroll-monthly-rubric-hint">Positive overtime and other taxable allowances require evidence of at least 10 characters.</p>
      <button class="action" type="button" [disabled]="rows().length >= (simulation() ? 199 : 200)" (click)="add()" i18n="@@payroll-add-monthly-rubric">Add rubric</button>
    </fieldset>
  `,
})
export class MonthlyRubricsComponent {
  readonly rows = model.required<MonthlyRubric[]>();
  readonly simulation = input(false);
  readonly disabled = input(false);
  protected readonly options = computed(() => Object.entries(monthlyRubricLabels)
    .filter(([code]) => this.simulation() || code !== 'CHRISTMAS'));
  protected add() {
    this.rows.update(rows => [...rows, { id: crypto.randomUUID(), code: 'MEAL', amount: '' }]);
  }
  protected remove(index: number) { this.rows.update(rows => rows.filter((_, position) => index !== position)); }
  protected change(index: number, changes: Partial<MonthlyRubric>) {
    this.rows.update(rows => rows.map((row, position) => position === index ? { ...row, ...changes } : row));
  }
}
