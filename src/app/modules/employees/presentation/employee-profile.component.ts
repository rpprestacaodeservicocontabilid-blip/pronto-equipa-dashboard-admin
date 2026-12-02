import { DatePipe } from '@angular/common';
import { Component, DestroyRef, Input, LOCALE_ID, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, Subscription, forkJoin, of } from 'rxjs';
import { employeeErrorMessage, employeeDocumentStatus } from './employee-display';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { DocumentsApi, storageUrl } from '../../documents/documents-api.service';
import { employeeGrants, EmployeeSection } from '../domain/employee-navigation';
import { BankAccount, Dependent, DependentInput, Employee, EmployeeHistory, EmployeePending, EmployeePersonal, EmployeeProfessional, EmployeeStatus, employeeStatuses, statusOptions } from '../domain/employee.models';
import { EmployeesApi } from '../infrastructure/employees-api.service';
import { OrganizationApi } from '../../organization/infrastructure/organization-api.service';
import { OrganizationRecord } from '../../organization/domain/organization.models';
import { luandaDateKey } from '../../../shared/utils/business-date';
import { normalizeCalculationAmount } from '../../../shared/utils/calculation-amount';
import { money } from '../../../shared/utils/format-money';

interface LinkedDocument { id: string; name: string; status: string; categoryCode: string | null; expiresAt: string | null }
const documentsPageSize = 25;
const emptyBank = (): BankAccount => ({ bankName: '', accountName: '', accountNumber: '', iban: null, currency: 'AOA' });
const emptyDependent = (): DependentInput => ({ fullName: '', relationship: '', dateOfBirth: null, fiscalDependent: false });
const optional = (value: string | null | undefined) => value?.trim() || null;

@Component({
  selector: 'app-employee-profile', standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, ComponentCardComponent],
  templateUrl: './employee-profile.component.html',
})
export class EmployeeProfileComponent implements OnInit {
  protected readonly documentStatus = employeeDocumentStatus;
  protected readonly copy = {
    rehire: $localize`:@@employees-rehire:Rehire`,
    uncategorised: $localize`:@@employees-uncategorised:Uncategorised`,
    noJobTitle: $localize`:@@employees-no-job-title:No job title`,
    noJobCategory: $localize`:@@employees-no-job-category:No job category`,
    profile: $localize`:@@employees-employee-profile:Employee profile`,
  };

  @Input({ required: true }) company = 0;
  @Input({ required: true }) employeeId = '';
  @Input() permissions: readonly string[] = [];
  @Input() view: EmployeeSection['view'] = 'profile';
  private readonly api = inject(EmployeesApi);
  private readonly organization = inject(OrganizationApi);
  private readonly locale = inject(LOCALE_ID);
  private readonly documentsApi = inject(DocumentsApi);
  private readonly destroy = inject(DestroyRef);
  private pendingRequest?: Subscription;
  protected readonly grants = employeeGrants;
  protected readonly labels = employeeStatuses;
  protected readonly employee = signal<Employee | null>(null);
  protected readonly history = signal<EmployeeHistory | null>(null);
  protected readonly bank = signal<BankAccount | null>(null);
  protected readonly dependents = signal<Dependent[]>([]);
  protected readonly documents = signal<LinkedDocument[]>([]);
  protected readonly link = signal<{ id: string; url: string } | null>(null);
  protected readonly loading = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly pending = signal<EmployeePending[] | null>(null);
  protected readonly pendingError = signal('');
  protected readonly structureError = signal('');
  protected readonly structure = [
    { key: 'organizationDepartmentId', resource: 'departments', label: $localize`:@@employees-organization-department:Department`, options: signal<OrganizationRecord[] | null>(null) },
    { key: 'jobFunctionId', resource: 'job-functions', label: $localize`:@@employees-job-function:Job function`, options: signal<OrganizationRecord[] | null>(null) },
    { key: 'costCenterId', resource: 'cost-centers', label: $localize`:@@employees-cost-center:Cost centre`, options: signal<OrganizationRecord[] | null>(null) },
  ] as const;
  protected readonly pendingFields: Record<EmployeePending['field'], string> = {
    dateOfBirth: $localize`:@@employees-date-of-birth:Date of birth`,
    identification: $localize`:@@employees-identification:Identification`,
    nif: 'NIF',
    socialSecurityNumber: 'INSS',
    admissionDate: $localize`:@@employees-admission-date:Admission date`,
    department: this.structure[0].label,
    jobFunction: this.structure[1].label,
    contract: $localize`:@@employees-work-contract:Employment contract`,
    baseSalary: $localize`:@@employees-historical-base-salary:Base salary`,
    iban: 'IBAN',
  };
  protected readonly pendingUses: Record<EmployeePending['affects'], string> = {
    REGISTRATION: $localize`:@@employees-registration-use:Registration`,
    PROCESSING: $localize`:@@employees-processing-use:Payroll processing`,
    PAYMENT: $localize`:@@employees-payment-use:Payment`,
  };
  protected period = luandaDateKey().slice(0, 7);
  protected baseSalary = '';
  protected documentsPage = 1;
  protected readonly documentsPageSize = documentsPageSize;
  protected firstName = '';
  protected lastName = '';
  protected personal: EmployeePersonal = { dateOfBirth: null, nationality: null, email: null, phone: null };
  protected job: EmployeeProfessional = { departmentId: null, jobTitle: null, jobCategory: null };
  protected bankDraft = emptyBank();
  protected dependent = emptyDependent();
  protected nextStatus: EmployeeStatus | '' = '';
  protected effectiveDate = '';
  protected reason = '';
  protected terminationReason = '';
  protected confirmed = false;
  protected documentId = '';

  ngOnInit() { this.load(); }

  protected allowed(grant: string) { return this.permissions.includes(grant); }
  protected salary(value: string) { return money(value, 'AOA', this.locale).replace('AOA', 'Kz'); }
  protected hasStructureOption(options: OrganizationRecord[], id?: string | null) {
    return options.some(option => option.id === id);
  }

  protected load(page = this.documentsPage) {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.structureError.set('');
    this.link.set(null);
    if (this.view === 'profile') this.loadPending();
    if (this.view === 'professional' && this.allowed('organization:read')) {
      for (const field of this.structure) {
        this.organization.all(this.company, field.resource).pipe(takeUntilDestroyed(this.destroy)).subscribe({
          next: options => field.options.set(options),
          error: () => {
            field.options.set(null);
            this.structureError.set($localize`:@@employees-structure-unavailable:The company structure could not be loaded.`);
          },
        });
      }
    }
    forkJoin({
      employee: this.api.get(this.company, this.employeeId),
      personal: this.view === 'personal' ? this.api.personal(this.company, this.employeeId) : of(null),
      bank: this.view === 'bank' ? this.api.bank(this.company, this.employeeId) : of(null),
      dependents: this.view === 'dependents' ? this.api.dependents(this.company, this.employeeId) : of([]),
      history: this.view === 'history'
        ? this.api.history(this.company, this.employeeId, this.allowed('salary-structure:assignments:read')) : of(null),
      documents: this.view === 'documents' ? this.documentsApi.get<LinkedDocument[]>(this.company, '', {
        employeeId: this.employeeId, page, limit: documentsPageSize,
      }) : of([]),
    }).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: data => {
        this.employee.set(data.employee);
        const { firstName, lastName, departmentId, jobTitle, jobCategory, organizationDepartmentId, jobFunctionId, costCenterId } = data.employee;
        this.firstName = firstName;
        this.lastName = lastName;
        this.job = { departmentId, jobTitle, jobCategory, organizationDepartmentId, jobFunctionId, costCenterId };
        if (data.personal) this.personal = { ...data.personal, dateOfBirth: data.personal.dateOfBirth?.slice(0, 10) ?? null };
        this.bank.set(data.bank);
        this.bankDraft = emptyBank();
        this.dependents.set(data.dependents);
        this.history.set(data.history);
        this.documents.set(data.documents);
        this.documentsPage = page;
        this.loading.set(false);
      },
      error: error => { this.error.set(employeeErrorMessage(error)); this.loading.set(false); },
    });
  }

  protected loadPending() {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(this.period)) return;
    this.pendingRequest?.unsubscribe();
    this.pending.set(null);
    this.pendingError.set('');
    this.pendingRequest = this.api.pending(this.company, this.employeeId, this.period + '-01')
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: pending => this.pending.set(pending),
        error: error => this.pendingError.set(employeeErrorMessage(error)),
      });
  }

  protected archive(row: Employee) {
    if (!this.allowed(this.grants.status)) return;
    this.save(this.api.setArchived(this.company, this.employeeId, !row.archivedAt),
      row.archivedAt ? $localize`:@@employees-archive-restored:Employee restored to operational lists.`
        : $localize`:@@employees-archive-completed:Employee archived.`);
  }

  protected statusChoices(current: EmployeeStatus): EmployeeStatus[] {
    if (current === 'TERMINATED') return this.allowed(this.grants.rehire) ? ['ACTIVE' as const] : [];
    return statusOptions.filter(status => status !== current &&
      this.allowed(status === 'TERMINATED' ? this.grants.terminate : this.grants.status));
  }
  protected saveNames() {
    if (!this.allowed(this.grants.update) || !this.firstName.trim() || !this.lastName.trim()) return;
    this.save(this.api.rename(this.company, this.employeeId, { firstName: this.firstName.trim(), lastName: this.lastName.trim() }), $localize`:@@employees-employee-name-updated:Employee name updated.`);
  }
  protected savePersonal() {
    if (!this.allowed(this.grants.personalManage)) return;
    const minutes = this.personal.normalAbsenceDayMinutes;
    if (minutes != null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)) {
      this.error.set($localize`:@@employees-invalid-absence-minutes:Enter a whole number from 1 to 1440 minutes.`);
      return;
    }
    this.save(this.api.updatePersonal(this.company, this.employeeId, {
      dateOfBirth: this.personal.dateOfBirth || null, nationality: optional(this.personal.nationality),
      email: optional(this.personal.email), phone: optional(this.personal.phone),
      normalAbsenceDayMinutes: minutes ?? null,
    }), $localize`:@@employees-personal-data-updated:Personal data updated.`);
  }
  protected saveTransfer() {
    const current = this.employee();
    if (!this.allowed(this.grants.transfer) || !this.effectiveDate || !this.reason.trim() ||
      (this.job.departmentId !== null && (!Number.isSafeInteger(this.job.departmentId) || this.job.departmentId < 1))) return;
    if (!current || current.archivedAt || current.status === 'TERMINATED') return;
    const baseSalary = this.allowed('salary-structure:assignments:manage') && this.baseSalary.trim()
      ? normalizeCalculationAmount(this.baseSalary) : undefined;
    if (baseSalary === null) {
      this.error.set($localize`:@@employees-invalid-base-salary:Enter a non-negative amount with up to two decimal places.`);
      return;
    }
    const changes: Partial<EmployeeProfessional> = {};
    if (current.departmentId !== this.job.departmentId) changes.departmentId = this.job.departmentId;
    if (current.jobTitle !== optional(this.job.jobTitle)) changes.jobTitle = optional(this.job.jobTitle);
    if (current.jobCategory !== optional(this.job.jobCategory)) changes.jobCategory = optional(this.job.jobCategory);
    for (const { key } of this.structure) {
      if ((current[key] ?? null) !== (this.job[key] ?? null)) changes[key] = this.job[key] ?? null;
    }
    if (baseSalary === undefined && !Object.keys(changes).length) {
      this.error.set($localize`:@@employees-no-professional-changes:Enter at least one professional or salary change.`);
      return;
    }
    this.save(this.api.transfer(this.company, this.employeeId, {
      ...changes, ...(baseSalary !== undefined ? { baseSalary } : {}),
      effectiveFrom: this.effectiveDate, reason: this.reason.trim(),
    }), $localize`:@@employees-transfer-recorded:Transfer recorded.`);
  }
  protected saveStatus() {
    const employee = this.employee();
    const status = this.nextStatus;
    if (!employee || !status || !this.statusChoices(employee.status).includes(status) || !this.confirmed ||
      !this.effectiveDate || !this.reason.trim() || (status === 'TERMINATED' && !this.terminationReason.trim())) return;
    const action = status === 'TERMINATED' ? 'termination' : employee.status === 'TERMINATED' ? 'rehire' : 'status';
    this.save(this.api.changeStatus(this.company, this.employeeId, action, {
      effectiveAt: this.effectiveDate, reason: this.reason.trim(),
      ...(action === 'status' ? { status } : {}),
      ...(action === 'termination' ? { terminationReason: this.terminationReason.trim() } : {}),
    }), $localize`:@@employees-employment-status-updated:Employment status updated.`);
  }
  protected saveBank() {
    const { bankName, accountName, accountNumber, iban, currency } = this.bankDraft;
    if (!this.allowed(this.grants.bankManage) || !bankName.trim() || !accountName.trim() || !accountNumber.trim()) return;
    const normalized = iban?.replace(/\s/g, '').toUpperCase() || null;
    if (normalized && !/^AO\d{23}$/.test(normalized)) {
      this.error.set($localize`:@@employees-invalid-iban:Enter an Angolan IBAN with AO followed by 23 digits.`);
      return;
    }
    this.save(this.api.updateBank(this.company, this.employeeId, {
      bankName: bankName.trim(), accountName: accountName.trim(), accountNumber: accountNumber.trim(),
      iban: normalized, currency: currency.trim().toUpperCase(),
    }), $localize`:@@employees-bank-account-updated:Bank account updated.`);
  }
  protected saveDependent() {
    if (!this.allowed(this.grants.dependentManage) || !this.dependent.fullName.trim() || !this.dependent.relationship.trim()) return;
    this.save(this.api.addDependent(this.company, this.employeeId, {
      fullName: this.dependent.fullName.trim(), relationship: this.dependent.relationship.trim(),
      dateOfBirth: this.dependent.dateOfBirth || null, fiscalDependent: this.dependent.fiscalDependent,
    }), $localize`:@@employees-dependent-added:Dependent added.`);
  }
  protected mask(value: string | null) {
    if (!value) return '—';
    return value.length > 4 ? '•••• ' + value.slice(-4) : '••••';
  }

  protected download(document: LinkedDocument) {
    if (this.busy() || !this.allowed('documents:download') || !['ACTIVE', 'ARCHIVED'].includes(document.status)) return;
    this.busy.set(true);
    this.error.set('');
    this.link.set(null);
    this.documentsApi.get<{ url: string }>(this.company, '/' + encodeURIComponent(document.id) + '/download')
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: result => {
          try { this.link.set({ id: document.id, url: storageUrl(result.url) }); }
          catch (error) { this.error.set(employeeErrorMessage(error)); }
          this.busy.set(false);
        },
        error: error => { this.error.set(employeeErrorMessage(error)); this.busy.set(false); },
      });
  }

  protected attachDocument() {
    const id = this.documentId.trim();
    if (!this.allowed('documents:associations:create') || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return;
    this.save(this.documentsApi.write(this.company, '/' + encodeURIComponent(id) + '/associations',
      { entityType: 'EMPLOYEE', entityId: this.employeeId }), $localize`:@@employees-document-associated:Document associated.`);
  }

  private save(request: Observable<unknown>, notice: string) {
    if (this.busy() || this.loading()) return;
    this.error.set('');
    this.notice.set('');
    this.busy.set(true);
    request.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => {
        this.busy.set(false);
        this.notice.set(notice);
        this.nextStatus = '';
        this.effectiveDate = '';
        this.reason = '';
        this.baseSalary = '';
        this.terminationReason = '';
        this.confirmed = false;
        this.dependent = emptyDependent();
        this.documentId = '';
        this.load();
      },
      error: error => { this.error.set(employeeErrorMessage(error)); this.busy.set(false); },
    });
  }
}
