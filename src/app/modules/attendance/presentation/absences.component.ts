import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { formatCivilDate, luandaDateKey } from '../../../shared/utils/business-date';
import { Absence, AbsenceAlert, AbsenceEffect, AbsenceFields, AbsenceHistory, AbsenceLossTerms, AbsenceReview, AbsenceStatus } from '../domain/absence.models';
import { AbsencesApi } from '../infrastructure/absences-api.service';
import { AttendanceApi } from '../infrastructure/attendance-api.service';
import { attendanceErrorMessage } from './attendance-error';

const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

@Component({
  selector: 'app-attendance-absences',
  standalone: true,
  imports: [FormsModule, RouterLink, ComponentCardComponent],
  templateUrl: './absences.component.html',
})
export class AbsencesComponent implements OnInit {
  @Input({ required: true }) context!: CompanyWorkspace;
  @Input() id = '';
  @Input() employeeFilter = '';
  private readonly api = inject(AbsencesApi);
  private readonly directory = inject(AttendanceApi);
  private readonly destroy = inject(DestroyRef);
  private readonly router = inject(Router);
  protected readonly history = signal<AbsenceHistory | null>(null);
  protected readonly rows = signal<Absence[]>([]);
  protected readonly workers = signal<{id: string; firstName: string; lastName: string; employeeNumber: string}[]>([]);
  protected readonly loading = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly directoryError = signal('');
  protected readonly alertError = signal('');
  protected readonly alert = signal<AbsenceAlert | null>(null);
  protected readonly editing = signal(false);
  protected readonly effect = signal<AbsenceEffect>('UNCONFIRMED');
  protected readonly date = formatCivilDate;
  protected readonly title = $localize`:@@attendance-absences:Absences`;
  protected readonly states = {
    PENDING: $localize`:@@attendance-absence-pending:Pending`,
    APPROVED: $localize`:@@attendance-absence-approved:Approved`,
    REJECTED: $localize`:@@attendance-absence-rejected:Rejected`,
    CANCELLED: $localize`:@@attendance-absence-cancelled:Cancelled`,
  };
  protected readonly effects = [
    ['UNCONFIRMED', $localize`:@@attendance-absence-unconfirmed:Unconfirmed`],
    ['NO_LOSS', $localize`:@@attendance-absence-no-loss:No pay loss`],
    ['LOSS', $localize`:@@attendance-absence-loss:Pay loss`],
  ] as const;
  protected readonly qualifications = [
    ['UNCLASSIFIED', $localize`:@@attendance-absence-unclassified:Unclassified`],
    ['JUSTIFIED', $localize`:@@attendance-absence-justified:Justified`],
    ['UNJUSTIFIED', $localize`:@@attendance-absence-unjustified:Unjustified`],
  ] as const;
  protected readonly policies = [
    ['FIXED', $localize`:@@attendance-absence-fixed:Fixed monthly`],
    ['ATTENDANCE', $localize`:@@attendance-absence-presence:Attendance-based`],
    ['UNCONFIRMED', this.effects[0][1]],
  ] as const;
  protected readonly alertLevels = {
    NONE: $localize`:@@attendance-absence-alert-none:Below alert threshold`,
    NEAR: $localize`:@@attendance-absence-alert-near:Near threshold`,
    REVIEW: $localize`:@@attendance-absence-alert-review:Review required`,
  };
  protected employeeId = '';
  protected page = 1;
  protected total = 0;
  protected draft = this.emptyDraft();
  protected attachments = '';
  protected foundation = '';
  protected terms: AbsenceLossTerms = { weeklyMinutes: 0, dailyMinutes: 0, mealPolicy: 'UNCONFIRMED', transportPolicy: 'UNCONFIRMED' };
  protected workingDays: number | null = null;

  ngOnInit() {
    this.employeeId = uuid.test(this.employeeFilter) ? this.employeeFilter : '';
    this.load();
    if (this.context.permissions.includes('employees.read')) this.directory.employees(this.context.company.id)
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: workers => this.workers.set(workers),
        error: error => this.directoryError.set(attendanceErrorMessage(error)),
      });
  }

  protected can(action: string) { return this.context.permissions.includes('attendance.absences.' + action); }
  protected employeeName(id: string) {
    const worker = this.workers().find(item => item.id === id);
    return worker ? worker.firstName + ' ' + worker.lastName : id;
  }
  protected effectLabel(value: AbsenceEffect) { return this.effects.find(([key]) => key === value)?.[1] ?? value; }
  protected qualificationLabel(value: AbsenceFields['qualification']) {
    return this.qualifications.find(([key]) => key === value)?.[1] ?? value;
  }
  protected policyLabel(value: AbsenceLossTerms['mealPolicy']) {
    return this.policies.find(([key]) => key === value)?.[1] ?? value;
  }

  protected load(page = 1) {
    if (this.loading()) return;
    if ((this.id && !uuid.test(this.id)) || (!this.id && this.employeeId && !uuid.test(this.employeeId))) {
      this.error.set($localize`:@@attendance-absence-invalid-id:Enter a valid record or employee identifier.`);
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.alert.set(null);
    this.alertError.set('');
    const company = this.context.company.id;
    const source: Observable<AbsenceHistory | { items: Absence[]; total: number }> =
      this.id ? this.api.detail(company, this.id) : this.api.list(company, page, this.employeeId);
    source.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.loading.set(false))).subscribe({
      next: result => {
        if ('absence' in result) {
          this.history.set(result);
          this.effect.set(result.absence.effect);
          this.loadAlerts(result.absence.employeeId);
        } else {
          this.rows.set(result.items); this.total = result.total; this.page = page;
          if (this.employeeId) this.loadAlerts(this.employeeId);
        }
      },
      error: error => this.error.set(attendanceErrorMessage(error)),
    });
  }

  private loadAlerts(employeeId: string) {
    this.api.alerts(this.context.company.id, employeeId).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: alert => { if (employeeId === (this.history()?.absence.employeeId ?? this.employeeId)) this.alert.set(alert); },
      error: error => this.alertError.set(attendanceErrorMessage(error)),
    });
  }

  protected edit(row?: Absence) {
    if (!this.can('manage')) return;
    this.draft = row ? { reason: row.reason, startDate: row.startDate, endDate: row.endDate, duration: row.duration,
      unit: row.unit, qualification: row.qualification, attachmentIds: row.attachmentIds } : this.emptyDraft();
    this.attachments = this.draft.attachmentIds.join(', ');
    this.editing.set(true);
  }

  protected save() {
    const row = this.history()?.absence;
    const attachmentIds = [...new Set(this.attachments.split(/[\s,]+/).filter(Boolean))];
    const duration = this.draft.duration.trim().replace(',', '.');
    const fields = { ...this.draft, reason: this.draft.reason.trim(), duration, attachmentIds };
    if (!this.can('manage') || this.loading() || this.busy()) return;
    if (!uuid.test(row?.employeeId ?? this.employeeId) || !fields.reason || !fields.startDate || !fields.endDate ||
      fields.startDate > fields.endDate || !/^\d{1,6}(?:\.\d{1,6})?$/.test(duration) || Number(duration) <= 0 ||
      attachmentIds.length > 30 || attachmentIds.some(id => !uuid.test(id))) {
      this.error.set($localize`:@@attendance-absence-invalid-data:Check the employee, dates, duration, reason, and attachment identifiers.`);
      return;
    }
    this.submit(this.api.save(this.context.company.id, row?.employeeId ?? this.employeeId, fields, row), !row);
  }

  protected decide(row: Absence, status: Exclude<AbsenceStatus, 'PENDING'>) {
    if (this.can('decide')) this.submit(this.api.decide(this.context.company.id, row, status));
  }
  protected setEffect(row: Absence) {
    if (this.can('confer') && row.effect !== this.effect()) this.submit(this.api.effect(this.context.company.id, row, this.effect()));
  }
  protected confirm(row: Absence) {
    if (!this.can('confer') || row.status !== 'APPROVED' || row.effect === 'UNCONFIRMED') return;
    const foundation = this.foundation.trim();
    const { weeklyMinutes, dailyMinutes, mealPolicy, transportPolicy } = this.terms;
    const workingDays = this.workingDays;
    if (foundation.length < 10 || (row.effect === 'LOSS' && (
      !row.startDate.startsWith('2026-') || row.startDate.slice(0, 7) !== row.endDate.slice(0, 7) ||
      !Number.isInteger(weeklyMinutes) || weeklyMinutes < 1 || weeklyMinutes > 3240 ||
      !Number.isInteger(dailyMinutes) || dailyMinutes < 1 || dailyMinutes > 1440 || dailyMinutes > weeklyMinutes ||
      (workingDays !== null && (!Number.isInteger(workingDays) || workingDays < 1 || workingDays > 31)) ||
      (workingDays === null && (mealPolicy === 'ATTENDANCE' || transportPolicy === 'ATTENDANCE'))
    ))) {
      this.error.set($localize`:@@attendance-absence-invalid-review:Check the month, work schedule, working days and justification of at least 10 characters.`);
      return;
    }
    const review: AbsenceReview = row.effect === 'LOSS' ? {
      ...this.terms, foundation, effect: 'LOSS', ...(workingDays === null ? {} : { workingDays }),
    } : { foundation, effect: 'NO_LOSS' };
    this.submit(this.api.confirm(this.context.company.id, row, review));
  }

  private submit(request: Observable<{ id: string }>, navigate = false) {
    if (this.busy() || this.loading()) return;
    this.busy.set(true); this.error.set('');
    request.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: result => {
        this.editing.set(false);
        this.foundation = '';
        if (navigate) void this.router.navigate(['/attendance', this.context.company.id, 'absences', result.id]);
        else this.load(this.page);
      },
      error: error => this.error.set(attendanceErrorMessage(error)),
    });
  }

  private emptyDraft(): AbsenceFields {
    const today = luandaDateKey();
    return { reason: '', startDate: today, endDate: today, duration: '', unit: 'DAYS', qualification: 'UNCLASSIFIED', attachmentIds: [] };
  }
}
