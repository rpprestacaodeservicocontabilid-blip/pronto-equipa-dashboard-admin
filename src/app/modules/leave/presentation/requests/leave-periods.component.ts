import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DraftSegment, Segment } from '../../domain/leave.models';

@Component({
  selector: 'app-leave-periods',
  standalone: true,
  imports: [FormsModule],
  template: `
    <fieldset class="space-y-3">
      <legend class="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100"><ng-container i18n="@@leave-leave-periods">Leave periods</ng-container></legend>
      @for (period of periods; track $index; let index = $index) {
        <div class="flex flex-wrap items-end gap-2">
          <label class="field"><ng-container i18n="@@leave-start-date">Start date</ng-container>
            <input class="control" type="date" [ngModel]="period.startDate" [ngModelOptions]="{standalone: true}"
              (ngModelChange)="replace(index, 'startDate', $event)" [attr.min]="minimum || null" [attr.max]="maximum || null" />
          </label>
          @if (editableDays) {
            <label class="field"><ng-container i18n="@@leave-request-days-optional">Requested days (optional)</ng-container>
              <input class="control" type="number" min="1" max="366" step="1" [ngModel]="period.days ?? null"
                [ngModelOptions]="{standalone: true}" (ngModelChange)="setDays(index, $event)" />
            </label>
          }
          <label class="field"><ng-container i18n="@@leave-end-date">End date</ng-container>
            <input class="control" type="date" [ngModel]="period.endDate" [ngModelOptions]="{standalone: true}"
              (ngModelChange)="replace(index, 'endDate', $event)" [attr.min]="period.startDate || minimum || null" [attr.max]="maximum || null" />
          </label>
          <button class="action" type="button" (click)="remove(index)" [disabled]="periods.length < 2"><ng-container i18n="@@leave-remove-period">Remove period</ng-container></button>
        </div>
      }
      <button class="action" type="button" [disabled]="periods.length >= 20" (click)="add()"><ng-container i18n="@@leave-add-period">Add period</ng-container></button>
    </fieldset>
  `,
})
export class LeavePeriodsComponent {
  @Input({ required: true }) periods!: DraftSegment[];
  @Input() editableDays = false;
  @Input() minimum = '';
  @Input() maximum = '';
  @Output() periodsChange = new EventEmitter<DraftSegment[]>();

  protected replace(index: number, key: keyof Segment, value: string) {
    this.periodsChange.emit(this.periods.map((period, position) => index === position
      ? { ...period, [key]: value, days: undefined } : period));
  }
  protected setDays(index: number, days: number | null) {
    this.periodsChange.emit(this.periods.map((period, position) => index === position ? { ...period, days } : period));
  }
  protected remove(index: number) { this.periodsChange.emit(this.periods.filter((_, position) => index !== position)); }
  protected add() { this.periodsChange.emit([...this.periods, { startDate: '', endDate: '' }]); }
}
