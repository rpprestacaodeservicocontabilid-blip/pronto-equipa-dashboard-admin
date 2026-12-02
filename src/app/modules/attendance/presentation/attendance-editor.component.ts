import { Component, DestroyRef, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Observable } from 'rxjs';
import { attendanceErrorMessage } from './attendance-error';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { UUID, UUID_PATTERN, dateKey } from '../domain/attendance-format';
import { Employee, PUNCH_TYPES, PunchType } from '../domain/attendance.models';
import { AttendanceApi } from '../infrastructure/attendance-api.service';

export type EditorAction = 'punch' | 'calculate' | 'justify' | 'correct' | 'rectify' | 'period'
  | 'approve' | 'reject' | 'return' | 'validate' | 'close';

export interface EditorRequest {
  action: EditorAction;
  id?: string;
  resource?: 'justifications' | 'corrections';
  employeeId?: string;
  date?: string;
}

const TITLES: Record<EditorAction, string> = {
  punch: $localize`:@@attendance-record-a-manual-punch:Record a manual punch`, calculate: $localize`:@@attendance-recalculate-a-workday:Recalculate a workday`, justify: $localize`:@@attendance-submit-justification:Submit justification`,
  correct: $localize`:@@attendance-request-correction:Request correction`, rectify: $localize`:@@attendance-request-post-close-rectification:Request post-close rectification`, period: $localize`:@@attendance-create-a-period:Create a period`,
  approve: $localize`:@@attendance-approve-request:Approve request`, reject: $localize`:@@attendance-reject-request:Reject request`, return: $localize`:@@attendance-return-for-correction:Return for correction`,
  validate: $localize`:@@attendance-validate-period:Validate period`, close: $localize`:@@attendance-close-period-and-generate-snapshot:Close period and generate snapshot`,
};

@Component({
  selector: 'app-attendance-editor',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent],
  templateUrl: './attendance-editor.component.html',
})
export class AttendanceEditorComponent {
  @Input({ required: true }) request!: EditorRequest;
  @Input({ required: true }) company!: number;
  @Input() employees: Employee[] = [];
  @Output() readonly cancelled = new EventEmitter<void>();
  @Output() readonly saved = new EventEmitter<string>();

  private readonly api = inject(AttendanceApi);
  private readonly destroy = inject(DestroyRef);
  private readonly idempotencyKey = crypto.randomUUID();
  protected readonly busy = signal(false);
  protected readonly confirmed = signal(false);
  protected readonly error = signal('');
  protected readonly titles = TITLES;
  protected readonly copy = {
    workDateOptional: $localize`:@@attendance-work-date-optional:Work date (optional)`,
    employeeId: $localize`:@@attendance-employee-id:Employee ID`,
    workDate: $localize`:@@attendance-work-date:Work date`,
    punchType: $localize`:@@attendance-punch-type:Punch type`,
    proposedPunchType: $localize`:@@attendance-proposed-punch-type:Proposed punch type`,
    selectAType: $localize`:@@attendance-select-a-type:Select a type`,
    keepOriginalType: $localize`:@@attendance-keep-original-type:Keep original type`,
    punchTimeYourLocalTime: $localize`:@@attendance-punch-time-your-local-time:Punch time (your local time)`,
    proposedTimeYourLocalTime: $localize`:@@attendance-proposed-time-your-local-time:Proposed time (your local time)`,
    occurrenceId: $localize`:@@attendance-occurrence-id:Occurrence ID`,
    originalTimeRecordId: $localize`:@@attendance-original-time-record-id:Original time record ID`,
    reasonOptional: $localize`:@@attendance-reason-optional:Reason (optional)`,
    reason: $localize`:@@attendance-reason:Reason`,
    saving: $localize`:@@attendance-saving:Saving…`,
  };
  protected readonly types = Object.entries(PUNCH_TYPES);
  protected readonly uuidPattern = UUID_PATTERN;
  protected readonly today = dateKey();

  protected save(form: NgForm) {
    if (form.invalid || this.busy() || (this.request.action === 'close' && !this.confirmed())) return;
    this.error.set('');
    let operation: Observable<unknown>;
    try {
      operation = this.operation(form.value);
    } catch (error) {
      this.error.set(attendanceErrorMessage(error));
      return;
    }
    this.busy.set(true);
    operation.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => {
        this.busy.set(false);
        this.saved.emit($localize`:@@attendance-operation-completed:Operation completed.`);
      },
      error: error => {
        this.busy.set(false);
        this.error.set(attendanceErrorMessage(error));
      },
    });
  }

  private operation(values: Record<string, string | undefined>): Observable<unknown> {
    const { action, id, resource } = this.request;
    const company = this.company;
    const reason = values['reason']?.trim() ?? '';
    const employeeId = values['employeeId'] ?? '';
    const punchType = values['punchType'] as PunchType | '';
    const occurredAt = values['occurredAt'] ? new Date(values['occurredAt']).toISOString() : undefined;
    switch (action) {
      case 'punch':
        return this.api.createPunch(company, {
          employeeId, punchType: punchType as PunchType, occurredAt: occurredAt!,
          workDate: values['workDate'] || undefined, idempotencyKey: this.idempotencyKey,
        });
      case 'calculate':
        return this.api.calculate(company, employeeId, values['workDate']!);
      case 'justify': {
        const occurrence = id ?? values['recordId'] ?? '';
        if (!UUID.test(occurrence) || !reason) throw new Error($localize`:@@attendance-enter-a-valid-occurrence-id-and-a-reason:Enter a valid occurrence ID and a reason.`);
        return this.api.justify(company, occurrence, reason, values['evidence']?.trim() || undefined);
      }
      case 'correct':
      case 'rectify': {
        const record = (action === 'correct' ? id : undefined) ?? values['recordId'] ?? '';
        if (!UUID.test(record) || !reason) throw new Error($localize`:@@attendance-enter-a-valid-time-record-id-and-a-reason:Enter a valid time record ID and a reason.`);
        if (!punchType && !occurredAt) throw new Error($localize`:@@attendance-enter-a-revised-time-or-select-a-revised-punch-type:Enter a revised time or select a revised punch type.`);
        return this.api.correct(company, record, { reason, occurredAt, punchType: punchType || undefined },
          action === 'rectify' ? id : undefined);
      }
      case 'period': {
        const start = values['startDate']!;
        const end = values['endDate']!;
        if (start > end) throw new Error($localize`:@@attendance-the-start-date-must-be-on-or-before-the-end-date:The start date must be on or before the end date.`);
        return this.api.createPeriod(company, start, end);
      }
      case 'approve':
      case 'reject':
      case 'return':
        if (action !== 'approve' && !reason) throw new Error($localize`:@@attendance-enter-a-reason-for-the-decision:Enter a reason for the decision.`);
        return this.api.decide(company, resource!, id!, action, reason || undefined);
      case 'validate':
      case 'close':
        return this.api.periodAction(company, id!, action);
    }
  }
}
