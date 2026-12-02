import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, map, switchMap } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace, companyScope } from '../../../core/api/company-workspace-api';
import { formatCivilDate, luandaDateKey } from '../../../shared/utils/business-date';

interface Parameter {
  category: 'IRT' | 'INSS' | 'OTHER';
  title: string;
  source: string;
  effectiveFrom: string;
  effectiveTo: string | null;
}
interface Revision {
  id: string;
  seriesId: string;
  revision: number;
  version: number;
  state: 'PENDING' | 'VALIDATED' | 'REVOKED';
  parameter: Parameter;
  actorId: number;
  reason: string | null;
  createdAt: string;
}
interface Eligibility {
  start: string;
  end: string;
  eligible: boolean;
  irt: Parameter[];
  inss: Parameter[];
}
type Envelope<T> = { data: T };

@Component({
  selector: 'app-company-legal-parameters', standalone: true, imports: [FormsModule],
  templateUrl: './company-legal-parameters.component.html',
})
export class CompanyLegalParametersComponent {
  @Input({ required: true }) context!: CompanyWorkspace;

  private readonly http = inject(HttpClient);
  private readonly url = inject(API_CONFIG).apiBaseUrl + '/legal-rules/parameters';
  private readonly destroy = inject(DestroyRef);
  protected readonly rows = signal<Revision[]>([]);
  protected readonly history = signal<Revision[]>([]);
  protected readonly eligibility = signal<Eligibility | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly states = { PENDING: 'Pendente', VALIDATED: 'Validado', REVOKED: 'Revogado' };
  protected date = formatCivilDate;
  protected month = luandaDateKey().slice(0, 7);
  protected draft = this.newDraft();
  protected editing: Revision | null = null;
  protected revoking: Revision | null = null;
  protected reason = '';

  ngOnInit() { this.run(this.list(), rows => this.rows.set(rows)); }

  protected canDecide() { return this.context.permissions.includes('legal-parameters:validate'); }

  protected edit(row: Revision | null) {
    this.editing = row;
    this.draft = row ? { ...row.parameter } : this.newDraft();
  }

  protected save() {
    const parameter = { ...this.draft, title: this.draft.title.trim(), source: this.draft.source.trim(), effectiveTo: this.draft.effectiveTo || null };
    if (!parameter.title || !parameter.source || !parameter.effectiveFrom) return;
    if (parameter.effectiveTo && parameter.effectiveTo < parameter.effectiveFrom) {
      this.error.set('O fim da vigência deve ser igual ou posterior ao início.');
      return;
    }
    const row = this.editing;
    this.mutate(row
      ? this.http.put(this.url + '/' + row.seriesId, { parameter, expectedRevision: row.revision }, this.scope())
      : this.http.post(this.url, parameter, this.scope()));
  }

  protected decide(row: Revision, action: 'validate' | 'revoke') {
    if (!this.canDecide() || (action === 'revoke' && !this.reason.trim())) return;
    this.mutate(this.http.post(this.url + '/' + row.seriesId + '/' + action, {
      expectedRevision: row.revision, ...(action === 'revoke' && { reason: this.reason.trim() }),
    }, this.scope()));
  }

  protected inspect(row: Revision) {
    this.history.set([]);
    this.run(this.http.get<Envelope<{ current: Revision; revisions: Revision[] }>>(this.url + '/' + row.seriesId, this.scope()),
      result => this.history.set(result.data.revisions));
  }

  protected check() {
    this.eligibility.set(null);
    if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(this.month)) return;
    this.run(this.http.get<Envelope<Eligibility>>(this.url + '/eligibility', { ...this.scope(), params: { month: this.month } }),
      result => this.eligibility.set(result.data));
  }

  private scope() { return companyScope(this.context.company.id); }
  private newDraft(): Parameter { return { category: 'IRT', title: '', source: '', effectiveFrom: '', effectiveTo: null }; }
  private list() { return this.http.get<Envelope<Revision[]>>(this.url, this.scope()).pipe(map(result => result.data)); }

  private mutate(request: Observable<unknown>) {
    this.run(request.pipe(switchMap(() => {
      this.eligibility.set(null);
      this.history.set([]);
      this.edit(null);
      this.revoking = null;
      this.reason = '';
      return this.list();
    })), rows => this.rows.set(rows));
  }

  private run<T>(request: Observable<T>, next: (data: T) => void) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    request.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)))
      .subscribe({ next, error: error => this.error.set(apiErrorMessage(error)) });
  }
}
