import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { map, of } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { isPayrollId } from '../domain/payroll-format';
import { PayrollApi } from '../infrastructure/payroll-api.service';
import { payrollFileDownload } from './payroll-file';
import { payrollQuery } from './payroll-ui';

@Component({
  selector: 'app-payroll-employment-declaration', standalone: true, imports: [FormsModule, ComponentCardComponent],
  template: `
    <app-component-card title="Employment declaration" i18n-title="@@payroll-employment-declaration-title">
      <p class="mb-4 text-sm text-gray-600 dark:text-gray-400" i18n="@@payroll-declaration-guidance">The declaration uses the original net pay from the closed payroll for the reference month and is generated without a signature.</p>
      <form class="space-y-4" (ngSubmit)="download()">
        @if (canSearch()) {
          <label class="field max-w-sm"><ng-container i18n="@@payroll-declaration-search">Search by employee name or number</ng-container>
            <input class="control" type="search" maxlength="100" name="search" [ngModel]="search()" (ngModelChange)="changeSearch($event)" [disabled]="file.busy()" />
          </label>
          @if (search().trim().length >= 2) {
            @let options = workers();
            @if (!options) { <p role="status" i18n="@@payroll-declaration-searching">Searching employees…</p> }
            @else if ('error' in options) { <p class="feedback" role="alert">{{ options.error }}</p> }
            @else {
              <label class="field max-w-sm"><ng-container i18n="@@payroll-employee">Employee</ng-container>
                <select class="control" name="employeeChoice" [(ngModel)]="employeeId" [disabled]="file.busy()">
                  <option value="">—</option>
                  @for (employee of options.data; track employee.id) {
                    <option [value]="employee.id">{{ employee.firstName }} {{ employee.lastName }} · {{ employee.employeeNumber }}</option>
                  }
                </select>
              </label>
              @if (!options.data.length) { <p class="text-sm" i18n="@@payroll-declaration-no-workers">No active employees match this search.</p> }
            }
          }
        } @else {
          <label class="field max-w-sm"><ng-container i18n="@@payroll-declaration-employee-id">Employee ID</ng-container>
            <input class="control" name="employeeId" maxlength="36" [(ngModel)]="employeeId" required [disabled]="file.busy()" />
          </label>
        }
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="field"><ng-container i18n="@@payroll-declaration-month">Reference month</ng-container>
            <input class="control" type="month" name="referenceMonth" required [max]="issueDate.slice(0, 7)" [(ngModel)]="referenceMonth" [disabled]="file.busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-declaration-date">Issue date</ng-container>
            <input class="control" type="date" name="issueDate" required [(ngModel)]="issueDate" [disabled]="file.busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-declaration-location">Place of issue</ng-container>
            <input class="control" name="location" required maxlength="150" [(ngModel)]="location" [disabled]="file.busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-declaration-purpose">Purpose</ng-container>
            <input class="control" name="purpose" required maxlength="500" [(ngModel)]="purpose" [disabled]="file.busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-declaration-signatory">Signatory name</ng-container>
            <input class="control" name="signatoryName" required maxlength="200" [(ngModel)]="signatoryName" [disabled]="file.busy()" />
          </label>
          <label class="field"><ng-container i18n="@@payroll-declaration-role">Signatory role</ng-container>
            <input class="control" name="signatoryRole" required maxlength="150" [(ngModel)]="signatoryRole" [disabled]="file.busy()" />
          </label>
        </div>
        <div class="flex flex-wrap items-end gap-3">
          <label class="field"><ng-container i18n="@@payroll-export-format">Export format</ng-container>
            <select class="control" name="format" [(ngModel)]="format" [disabled]="file.busy()"><option value="PDF">PDF</option><option value="DOCX">Word (DOCX)</option></select>
          </label>
          <button class="action action-primary" type="submit" [disabled]="file.busy() || !valid()" i18n="@@payroll-declaration-download">Download declaration</button>
        </div>
      </form>
      @if (file.error()) { <p class="feedback mt-3" role="alert">{{ file.error() }}</p> }
      @if (file.notice()) { <p class="notice mt-3" role="status">{{ file.notice() }}</p> }
    </app-component-card>
  `,
})
export class PayrollEmploymentDeclarationComponent {
  readonly context = input.required<CompanyWorkspace>();
  private readonly api = inject(PayrollApi);
  protected readonly file = payrollFileDownload();
  protected readonly canSearch = computed(() => this.context().permissions.includes('employees.read'));
  protected readonly search = signal('');
  protected readonly workers = payrollQuery(computed(() => ({ company: this.context().company.id,
    search: this.search().trim(), allowed: this.canSearch(),
  })), ({ company, search, allowed }) => allowed && search.length >= 2
    ? this.api.employees(company, 1, search, true).pipe(map(reply => reply.data.filter(row => row.status === 'ACTIVE')))
    : of([]));
  protected employeeId = '';
  protected issueDate = luandaDateKey();
  protected referenceMonth = this.issueDate.slice(0, 7);
  protected location = '';
  protected purpose = '';
  protected signatoryName = '';
  protected signatoryRole = '';
  protected format: 'PDF' | 'DOCX' = 'PDF';

  protected changeSearch(search: string) { this.employeeId = ''; this.search.set(search); }

  protected valid() {
    return isPayrollId(this.employeeId.trim()) && !!this.issueDate && !!this.referenceMonth &&
      this.referenceMonth <= this.issueDate.slice(0, 7) &&
      [this.location, this.purpose, this.signatoryName, this.signatoryRole].every(value => !!value.trim());
  }

  protected download() {
    if (!this.valid()) return;
    const { referenceMonth, issueDate, format } = this;
    const request = this.api.exportEmploymentDeclaration(this.context().company.id, {
      employeeId: this.employeeId.trim(), referenceMonth, issueDate, format, location: this.location.trim(),
      purpose: this.purpose.trim(), signatoryName: this.signatoryName.trim(), signatoryRole: this.signatoryRole.trim(),
    });
    this.file.download(request, `declaracao-vinculo-laboral-${referenceMonth}.${format.toLowerCase()}`);
  }
}
