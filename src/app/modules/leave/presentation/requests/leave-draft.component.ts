import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { CompanyWorkspace } from '../../../../core/api/company-workspace-api';
import { leaveErrorMessage } from '../../application/leave-error';
import { ComponentCardComponent } from '../../../../shared/components/common/component-card/component-card.component';
import { LeaveDirectory } from '../../application/leave-directory';
import { DraftSegment, LEAVE_TYPES, LeaveConflict, LeaveRequest, LeaveType } from '../../domain/leave.models';
import { checkedSegments, dateKey } from '../../domain/leave-rules';
import { LeaveApi } from '../../infrastructure/leave-api.service';
import { LeavePeriodsComponent } from './leave-periods.component';

@Component({
  selector: 'app-leave-draft',
  standalone: true,
  imports: [FormsModule, RouterLink, ComponentCardComponent, LeavePeriodsComponent],
  templateUrl: './leave-draft.component.html',
})
export class LeaveDraftComponent implements OnInit {
  protected readonly copy = {
    editDraft: $localize`:@@leave-edit-draft:Edit draft`,
    newLeaveRequest: $localize`:@@leave-new-leave-request:New leave request`,
    working: $localize`:@@leave-working:Working…`,
    saveDraft: $localize`:@@leave-save-draft:Save draft`,
    calendarEstimate: $localize`:@@leave-calendar-estimate:Company calendar estimate`,
    blockingOverlaps: $localize`:@@leave-blocking-overlaps:Blocking overlaps`,
    unavailable: $localize`:@@leave-unavailable:Unavailable`,
    checkUnavailable: $localize`:@@leave-check-unavailable:Check unavailable`,
  };
  protected annualPlanTitle() { return $localize`:@@leave-add-annual-plan-period:Add annual plan period · ${this.planYear}:YEAR:`; }
  protected workingDays(days: number) { return $localize`:@@leave-working-days-count:Working days: ${days}:DAYS:`; }
  @Input({ required: true }) context!: CompanyWorkspace;
  @Input() request: LeaveRequest | null = null;
  @Output() changed = new EventEmitter<void>();
  @Output() dismissed = new EventEmitter<void>();
  protected readonly directory = inject(LeaveDirectory);
  private readonly api = inject(LeaveApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroy = inject(DestroyRef);
  protected readonly types = Object.entries(LEAVE_TYPES) as [LeaveType, string][];
  protected employeeId = '';
  protected type: LeaveType = 'ANNUAL';
  protected reason = '';
  protected periods: DraftSegment[] = [{ startDate: '', endDate: '' }];
  protected planYear = '';
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly preview = signal<{ days: number | null; conflicts: LeaveConflict[] | null } | null>(null);

  ngOnInit() {
    if (this.request) {
      this.employeeId = this.request.employeeId;
      this.type = this.request.leaveType;
      this.reason = this.request.reason ?? '';
      this.periods = this.request.periods.map(({ startDate, endDate, calculatedDays }) => ({ startDate, endDate, days: calculatedDays }));
    } else {
      const year = this.route.snapshot.queryParamMap.get('plan') ?? '';
      if (/^20\d{2}$/.test(year)) this.planYear = year;
      const employee = this.route.snapshot.queryParamMap.get('employee') ?? '';
      if (/^[a-f\d-]{36}$/i.test(employee)) this.employeeId = employee;
      const start = this.planYear ? this.planYear + '-01-01' : dateKey();
      this.periods = [{ startDate: start, endDate: start }];
    }
  }

  protected get allowed() {
    return this.request ? this.request.status === 'DRAFT' && this.has('leave.requests.update')
      : this.has('leave.requests.create') && this.has('employees.read');
  }

  protected has(permission: string) { return this.context.permissions.includes(permission); }

  private segments() {
    if (!this.employeeId) throw new Error($localize`:@@leave-select-an-employee:Select an employee.`);
    const periods = checkedSegments(this.periods);
    if (this.planYear && periods.some(period => !period.startDate.startsWith(this.planYear) || !period.endDate.startsWith(this.planYear))) {
      throw new Error($localize`:@@leave-planned-periods-must-fall-within-the-selected-year:Planned periods must fall within the selected year.`);
    }
    return periods.map(period => {
      const days = this.periods.find(item => item.startDate === period.startDate && item.endDate === period.endDate)?.days;
      if (days == null) return period;
      if (!Number.isInteger(days) || days < 1 || days > 366) {
        throw new Error($localize`:@@leave-invalid-request-days:Enter between 1 and 366 whole days per period.`);
      }
      return { ...period, days };
    });
  }

  protected inspect() {
    if ((!this.has('leave.requests.create') && !this.has('leave.planning.read')) || this.busy()) return;
    this.error.set('');
    this.preview.set(null);
    try {
      const periods = checkedSegments(this.periods);
      this.busy.set(true);
      const company = this.context.company.id;
      forkJoin({
        suggestions: this.has('leave.requests.create') ? forkJoin(periods.map(period => this.api.suggestDays(company, period))).pipe(
          catchError(() => of(null))) : of(null),
        conflicts: this.employeeId && this.has('leave.planning.read')
          ? forkJoin(periods.map(period => this.api.conflicts(company, this.employeeId, period, this.request?.id))).pipe(
            map(results => results.flat()), catchError(() => of(null))) : of(null),
      }).pipe(takeUntilDestroyed(this.destroy)).subscribe(({ suggestions, conflicts }) => {
        if (suggestions) {
          this.periods = this.periods.map(period => {
            const index = periods.findIndex(item => item.startDate === period.startDate && item.endDate === period.endDate);
            const suggested = suggestions[index]?.suggestedDays;
            return period.days == null && suggested > 0 && suggested <= 366 ? { ...period, days: suggested } : period;
          });
        }
        this.preview.set({ days: suggestions?.reduce((sum, item) => sum + item.suggestedDays, 0) ?? null, conflicts });
        this.busy.set(false);
      });
    } catch (error) { this.error.set(leaveErrorMessage(error)); }
  }

  protected save() {
    if (!this.allowed || this.busy()) return;
    this.error.set('');
    try {
      const segments = this.segments();
      const company = this.context.company.id;
      const input = { leaveType: this.type, reason: this.reason.trim() || null, segments };
      const operation = this.request ? this.api.edit(company, this.request, input)
        : this.api.create(company, { ...input, employeeId: this.employeeId });
      this.busy.set(true);
      operation.pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: record => {
          this.busy.set(false);
          if (this.request) this.changed.emit();
          else void this.router.navigate(['/leave', company, 'requests', record.id]);
        },
        error: error => { this.error.set(leaveErrorMessage(error)); this.busy.set(false); },
      });
    } catch (error) { this.error.set(leaveErrorMessage(error)); }
  }
}
