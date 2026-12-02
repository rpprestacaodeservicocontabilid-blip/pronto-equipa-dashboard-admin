import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, of } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { EmployeeLookupComponent } from '../../employees/presentation/employee-lookup.component';
import { isPayrollId, payrollDate } from '../../payroll/domain/payroll-format';
import { payrollFileDownload } from '../../payroll/presentation/payroll-file';
import { payrollQuery } from '../../payroll/presentation/payroll-ui';
import { CaseAction, DisciplinaryApi, DisciplinaryCase, DisciplinaryDocument, DisciplinarySummary, DocumentKind } from '../infrastructure/disciplinary-api';
import { actionFields, actionLabels, appointment, documentLabels, Field, methods, outcomes, statusLabels, unionReason, unionSent } from './disciplinary-fields';

@Component({
  selector: 'app-disciplinary-workspace', standalone: true,
  imports: [ComponentCardComponent, FormsModule, NgTemplateOutlet, EmployeeLookupComponent],
  templateUrl: './disciplinary-workspace.component.html',
})
export class DisciplinaryWorkspaceComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(DisciplinaryApi);
  private readonly destroy = inject(DestroyRef);
  private readonly revision = signal(0);
  protected readonly company = computed(() => this.context().company.id);
  protected readonly canManage = computed(() => this.context().permissions.includes('disciplinary:manage'));
  protected readonly canDecide = computed(() => this.context().permissions.includes('disciplinary:decide'));
  protected readonly file = payrollFileDownload();
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly page = signal(1);
  protected readonly historyPage = signal(1);
  protected readonly selected = signal('');
  protected readonly showHistory = signal(false);
  protected readonly editor = signal<{ action: CaseAction; row?: DisciplinarySummary } | null>(null);
  protected readonly statusLabels = statusLabels;
  protected readonly actionLabels = actionLabels;
  protected readonly documentLabels = documentLabels;
  protected readonly date = payrollDate;
  protected readonly today = luandaDateKey();
  protected schedule = false;
  protected employeeId = '';
  protected draft: Record<string, string> = {};
  protected confirmed: Record<string, boolean> = {};

  protected readonly list = payrollQuery(computed(() => ({ company: this.company(), page: this.page(), revision: this.revision() })),
    ({ company, page }) => this.api.list(company, page));
  protected readonly detail = payrollQuery(computed(() => ({ company: this.company(), id: this.selected(), revision: this.revision() })),
    ({ company, id }) => id ? this.api.case(company, id) : of(null));
  protected readonly history = payrollQuery(computed(() => ({ company: this.company(), id: this.selected(), enabled: this.showHistory(),
    page: this.historyPage(), revision: this.revision() })),
    ({ company, id, enabled, page }) => id && enabled ? this.api.revisions(company, id, page) : of(null));

  protected actions(row: DisciplinaryCase): CaseAction[] {
    if (row.status === 'INTERVIEW_RECORDED') return [...(this.canDecide() ? ['decision'] as const : []), ...(this.canManage() ? ['archive'] as const : [])];
    if (!this.canManage()) return [];
    switch (row.status) {
      case 'PREPARATION': return ['edit', 'deliver', 'archive'];
      case 'SUMMONS_DELIVERED': return ['interview', 'interview-notes', 'archive'];
      case 'DECISION_RECORDED': return ['communication'];
      default: return [];
    }
  }

  protected documentKinds(row: DisciplinaryCase): DocumentKind[] {
    switch (row.status) {
      case 'PREPARATION': return row.data.preparation.summons ? ['NOTICE', 'SUMMONS'] : ['NOTICE'];
      case 'SUMMONS_DELIVERED': return ['SUMMONS'];
      case 'INTERVIEW_RECORDED': return ['MINUTES'];
      case 'DECISION_RECORDED': case 'COMMUNICATION_COMPLETED': return ['MINUTES', 'DECISION'];
      default: return [];
    }
  }

  protected choose(id: string) {
    this.editor.set(null); this.selected.set(id); this.showHistory.set(false); this.historyPage.set(1);
    this.error.set(''); this.notice.set('');
  }

  protected reload() { this.editor.set(null); this.error.set(''); this.revision.update(value => value + 1); }

  protected begin(action: CaseAction, row?: DisciplinaryCase) {
    this.error.set(''); this.notice.set('');
    const preparation = row?.data.preparation;
    const summons = preparation?.summons;
    this.schedule = action === 'edit' && !!summons;
    this.confirmed = {};
    this.employeeId = '';
    this.draft = action === 'edit' && preparation
      ? { factsOn: preparation.factsOn, knownOn: preparation.knownOn, facts: preparation.facts,
          qualification: preparation.qualification, holidays: preparation.holidays.join('\n'), ...summons }
      : action === 'deliver' && summons ? { ...summons }
      : action === 'interview' && row?.data.delivery ? { heldOn: row.data.delivery.interviewOn }
      : action === 'open' ? { openedOn: this.today } : {};
    this.editor.set({ action, row });
  }

  protected fields(action: CaseAction) {
    if ((action === 'open' || action === 'edit') && this.schedule) return [...actionFields[action], ...appointment];
    if (action === 'communication' && this.draft['unionStatus'])
      return [...actionFields[action], ...(this.draft['unionStatus'] === 'SENT' ? unionSent : [unionReason])];
    return actionFields[action];
  }

  protected valid(action: CaseAction) {
    if (action === 'open' && !isPayrollId(this.employeeId)) return false;
    return this.fields(action).every(field => field.kind === 'check' ? this.confirmed[field.key] :
      (this.draft[field.key]?.trim().length ?? 0) >= (field.key === 'holidays' ? 0 : field.min ?? 1));
  }

  protected save() {
    const editor = this.editor();
    if (!editor || this.busy() || !this.valid(editor.action)) return;
    const { action, row } = editor;
    const values = (fields: Field[]) => Object.fromEntries(fields.map(field => [field.key,
      field.kind === 'check' ? this.confirmed[field.key] : this.draft[field.key]?.trim() ?? '']));
    const payload: Record<string, unknown> = values(actionFields[action]);
    if (action === 'open' || action === 'edit') {
      payload['holidays'] = String(payload['holidays']).split(/[\s,;]+/).filter(Boolean);
      if (action === 'open') payload['employeeId'] = this.employeeId;
      if (this.schedule) payload['summons'] = values(appointment);
    }
    if (action === 'communication') {
      delete payload['unionStatus'];
      payload['unionReview'] = this.draft['unionStatus'] === 'SENT'
        ? { status: 'SENT', sentOn: this.draft['unionSentOn'], evidence: this.draft['unionEvidence']?.trim() }
        : { status: 'NOT_APPLICABLE', reason: this.draft['unionReason']?.trim() };
    }
    this.mutate(this.api.save(this.company(), action, payload, row), updated => {
      this.choose(updated.id);
      this.notice.set($localize`:@@disciplinary-saved:Proceeding updated.`);
    });
  }

  protected capture(row: DisciplinaryCase, kind: DocumentKind) {
    if (!this.canManage() || this.busy() || !this.documentKinds(row).includes(kind)) return;
    this.mutate(this.api.capture(this.company(), row, kind), () =>
      this.notice.set($localize`:@@disciplinary-document-saved:Document snapshot saved.`));
  }

  protected download(row: DisciplinaryCase, document: DisciplinaryDocument, format: 'PDF' | 'DOCX') {
    this.file.download(this.api.document(this.company(), row.id, document.id, format), `disciplinar-${document.kind.toLowerCase()}.${format.toLowerCase()}`);
  }

  protected method(value: string) { return methods.find(choice => choice.value === value)?.label ?? value; }
  protected outcome(value: string) { return outcomes.find(choice => choice.value === value)?.label ?? value; }

  private mutate<T>(request: Observable<T>, finish: (value: T) => void) {
    this.busy.set(true); this.error.set(''); this.notice.set('');
    request.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: value => { finish(value); this.revision.update(revision => revision + 1); },
      error: error => this.error.set(apiErrorMessage(error)),
    });
  }
}
