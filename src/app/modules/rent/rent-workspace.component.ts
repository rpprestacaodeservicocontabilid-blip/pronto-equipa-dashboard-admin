import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, switchMap } from 'rxjs';
import { apiErrorMessage } from '../../core/api/api-error';
import { CompanyWorkspace } from '../../core/api/company-workspace-api';
import { formatCivilDate, luandaDateKey } from '../../shared/utils/business-date';
import { normalizeCalculationAmount } from '../../shared/utils/calculation-amount';
import { payrollFileDownload } from '../payroll/presentation/payroll-file';
import { RentApi } from './rent-api';
import {
  RentCenter, RentDocument, RentView, RentWorker, attachmentKinds, centerFields,
  companyFields, documentFields, documentKinds, rentFields, workerFields,
} from './rent.models';

@Component({
  selector: 'app-rent-workspace', standalone: true, imports: [FormsModule], templateUrl: './rent-workspace.component.html',
})
export class RentWorkspaceComponent {
  @Input({ required: true }) context!: CompanyWorkspace;

  private readonly api = inject(RentApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly file = payrollFileDownload();
  protected readonly formFields = { companyFields, centerFields, workerFields, documentFields, documentKinds, attachmentKinds };
  protected readonly formatDate = formatCivilDate;
  protected readonly today = luandaDateKey();
  protected readonly view = signal<RentView | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected year = Number(this.today.slice(0, 4));
  protected company: Partial<RentView['snapshot']['company']> = {};
  protected centers: RentCenter[] = [];
  protected companyAttachments = '';
  protected worker: (RentWorker & { document: RentDocument }) | null = null;
  protected workerId = '';
  protected review = this.prepareReview();
  protected delivery = { date: this.today, reference: '' };

  ngOnInit() { this.load(); }

  protected load() {
    if (this.busy()) return;
    if (!Number.isInteger(this.year) || this.year < 2000 || this.year > 2100) {
      this.error.set('Indique um ano inteiro entre 2000 e 2100.');
      return;
    }
    this.view.set(null);
    this.notice.set('');
    this.error.set('');
    this.busy.set(true);
    this.api.view(this.context.company.id, this.year).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)),
    ).subscribe({ next: view => this.apply(view), error: error => this.error.set(apiErrorMessage(error)) });
  }

  protected selectWorker(id: string) {
    this.workerId = id;
    const worker = this.view()?.snapshot.workers.find(item => item.id === id);
    this.worker = worker ? { ...structuredClone(worker), document: { ...worker.document } } : null;
  }

  protected pendingName(issue: RentView['pending'][number], view: RentView) {
    if (issue.scope === 'WORKER') return view.snapshot.workers.find(worker => worker.id === issue.id)?.name ?? 'Trabalhador';
    if (issue.scope === 'CENTER') return view.snapshot.centers.find(center => center.id === issue.id)?.name ?? 'Centro físico';
    return view.snapshot.company.name;
  }

  protected addCenter() { this.centers.push({ id: crypto.randomUUID() }); }

  protected saveConfiguration() {
    this.save('', { configuration: {
      regime: 'REGULAR_ANNUAL', company: rentFields(companyFields, this.company),
      centers: this.centers.map(center => ({
        id: center.id, ...(center.organizationId && { organizationId: center.organizationId }), ...rentFields(centerFields, center),
      })),
      attachments: this.companyAttachments.split(/[\s,]+/).filter(Boolean),
    } });
  }

  protected saveWorker(worker: RentWorker) {
    const contractSalary = this.amount(worker.contractSalary);
    const totalRemuneration = this.amount(worker.totalRemuneration);
    if (contractSalary === null || totalRemuneration === null) {
      this.error.set('Indique montantes não negativos com até 12 algarismos inteiros e duas casas decimais.');
      return;
    }
    this.save('/workers/' + worker.id, { worker: {
      ...rentFields(workerFields, worker), contractSalary, totalRemuneration,
      angolanNationality: worker.angolanNationality, centerId: worker.centerId || undefined,
      totalConfirmed: !!worker.totalConfirmed,
      document: { ...rentFields(documentFields, worker.document ?? {}), kind: worker.document?.kind || undefined },
      attachments: worker.attachments.map(({ documentId, kind }) => ({ documentId: documentId.trim(), kind })),
    } });
  }

  protected confirmReview(view: RentView) {
    if (Object.values(this.review).every(Boolean)) this.save('/review', { fingerprint: view.fingerprint, confirmations: this.review });
  }

  protected declareDelivery() { this.save('/delivery', { delivery: this.delivery }); }

  protected download(view: RentView, format: 'pdf' | 'xlsx' | 'json') {
    const year = view.snapshot.year;
    this.file.download(this.api.export(this.context.company.id, year, format), 'rent-' + year + '.' + format);
  }

  private amount(input?: string) { return input?.trim() ? normalizeCalculationAmount(input) : undefined; }

  private prepareReview() { return { companyInInefop: false, centers: false, workers: false, attachments: false }; }

  private apply(view: RentView) {
    this.view.set(view);
    this.company = { ...view.snapshot.company };
    this.centers = structuredClone(view.snapshot.centers);
    this.companyAttachments = view.snapshot.attachments.map(item => item.documentId).join('\n');
    this.selectWorker(this.workerId);
    this.review = this.prepareReview();
    this.delivery = { date: this.today, reference: '' };
  }

  private save(operation: string, body: object) {
    const view = this.view();
    if (!view || view.delivery || this.busy()) return;
    const company = this.context.company.id;
    const year = view.snapshot.year;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    this.api.save(company, year, operation, { ...body, expectedRevision: view.revision }).pipe(
      switchMap(() => {
        this.notice.set('Alteração guardada.');
        this.view.set(null);
        return this.api.view(company, year);
      }),
      takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)),
    ).subscribe({ next: updated => this.apply(updated), error: error => this.error.set(apiErrorMessage(error)) });
  }
}
