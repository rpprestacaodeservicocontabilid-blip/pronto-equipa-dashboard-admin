import { Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyDetails, CompanyIdentification } from '../../../core/api/company-workspace-api';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { CompanyAccessApi, CompanyBankDetails } from './company-access-api';

type BasicFields = Record<'name' | 'nif' | 'email' | 'phone', string>;
type ProfileFields = Record<keyof CompanyIdentification, string>;
type BankFields = Record<keyof CompanyBankDetails, string>;
type Field<K> = { key: K; label: string; max: number };
const trim = (value?: string | null) => value?.trim() || null;
const present = <K extends string>(fields: Record<K, string>): Record<K, string | null> =>
  Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, trim(value as string)])) as Record<K, string | null>;

@Component({
  selector: 'app-company-identification',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent],
  templateUrl: './company-identification.component.html',
})
export class CompanyIdentificationComponent implements OnInit {
  readonly company = input.required<CompanyDetails>();
  readonly canEdit = input.required<boolean>();
  private readonly api = inject(CompanyAccessApi);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  protected readonly saving = signal(false);
  protected readonly result = signal<{ text: string; error: boolean } | null>(null);
  protected readonly errorMessage = apiErrorMessage;
  protected readonly basic: Field<keyof BasicFields>[] = [
    { key: 'name', label: $localize`:@@tenancy-legal-name:Legal name`, max: 200 },
    { key: 'nif', label: $localize`:@@tenancy-tax-id:Tax ID (NIF)`, max: 50 },
    { key: 'email', label: $localize`:@@tenancy-contact-email:Contact email`, max: 255 },
    { key: 'phone', label: $localize`:@@tenancy-telephone:Telephone`, max: 30 },
  ];
  protected readonly identification: Field<keyof ProfileFields>[] = [
    { key: 'tradeName', label: $localize`:@@tenancy-trade-name:Trade name`, max: 200 },
    { key: 'inssRegistration', label: $localize`:@@tenancy-inss-registration:INSS registration`, max: 40 },
    { key: 'address', label: $localize`:@@tenancy-company-address:Address`, max: 300 },
    { key: 'province', label: $localize`:@@tenancy-company-province:Province`, max: 100 },
    { key: 'municipality', label: $localize`:@@tenancy-company-municipality:Municipality`, max: 100 },
    { key: 'logoUrl', label: $localize`:@@tenancy-logo-url:Logo URL`, max: 2048 },
  ];
  protected readonly bankFields: Field<keyof BankFields>[] = [
    { key: 'bankName', label: $localize`:@@tenancy-bank-name:Bank name`, max: 120 },
    { key: 'accountName', label: $localize`:@@tenancy-bank-account-name:Bank account name`, max: 200 },
    { key: 'accountNumber', label: $localize`:@@tenancy-bank-account-number:Bank account number`, max: 50 },
    { key: 'iban', label: 'IBAN', max: 80 },
  ];
  protected basicDraft: BasicFields = { name: '', nif: '', email: '', phone: '' };
  protected profileDraft: ProfileFields = { tradeName: '', inssRegistration: '', address: '', province: '', municipality: '', logoUrl: '' };
  protected bankDraft: BankFields = { bankName: '', accountName: '', accountNumber: '', iban: '' };
  protected readonly bank = rxResource({
    params: () => this.canEdit() ? this.company().id : undefined,
    stream: ({ params }) => this.api.bankDetails(params),
  });
  protected readonly editingBank = signal(false);

  ngOnInit() {
    const company = this.company();
    for (const { key } of this.basic) this.basicDraft[key] = company[key] ?? '';
    for (const { key } of this.identification) this.profileDraft[key] = company.profile?.[key] ?? '';
  }

  protected saveProfile() {
    if (!this.canEdit() || this.saving()) return;
    const { name, ...base } = present(this.basicDraft);
    if (!name || name.length < 2 || name.length > 200) return;
    this.save(this.api.updateCompany(this.company().id, { name, ...base, profile: present(this.profileDraft) }), () => {
      void this.router.navigateByUrl(this.router.url, { onSameUrlNavigation: 'reload' });
    });
  }

  protected editBank() {
    if (!this.canEdit() || !this.bank.hasValue()) return;
    const bank = this.bank.value();
    for (const { key } of this.bankFields) this.bankDraft[key] = bank?.[key] ?? '';
    this.editingBank.set(true);
  }

  protected saveBank() {
    if (!this.canEdit() || this.saving() || !this.editingBank()) return;
    const details = present(this.bankDraft);
    this.save(this.api.updateBankDetails(this.company().id, details), () => {
      this.editingBank.set(false);
      this.bank.reload();
    });
  }

  private save(operation: Observable<unknown>, onSave?: () => void) {
    this.result.set(null);
    this.saving.set(true);
    operation.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.result.set({ text: $localize`:@@tenancy-access-saved:Changes saved.`, error: false });
        onSave?.();
      },
      error: error => this.result.set({ text: apiErrorMessage(error), error: true }),
    });
  }
}
