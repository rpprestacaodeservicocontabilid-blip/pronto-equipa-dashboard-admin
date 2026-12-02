import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { companyScope } from '../../../core/api/company-workspace-api';

export const RECORDED_PAYMENTS_READ = 'payments:recorded:read';
export const RECORDED_PAYMENTS_MANAGE = 'payments:recorded:manage';
export type PaymentMethod = 'BANK_TRANSFER' | 'CASH' | 'CHEQUE';
export interface PaymentTerms { paymentDate: string; method?: PaymentMethod; reference: string }
export interface ExpectedBalance { resultId: string; balance: string }
export interface RecordedBalance extends ExpectedBalance {
  runId: string; employeeId: string; net: string; paid: string; pendingBank: boolean; excess: boolean; active: boolean;
}
export interface RecordedMovement {
  id: string; originalId: string | null; amount: string; paymentDate: string;
  method: PaymentMethod | 'UNSPECIFIED'; reference: string; reason: string | null;
}
export interface RecordedResult extends RecordedBalance { movements: RecordedMovement[] }

@Injectable({ providedIn: 'root' })
export class RecordedPaymentsApi {
  private readonly http = inject(HttpClient);
  private readonly url = inject(API_CONFIG).apiBaseUrl + '/payments/recorded';

  private read<T>(company: number, path: string) {
    return this.http.get<{ data: T }>(this.url + path, companyScope(company)).pipe(map(response => response.data));
  }

  private write(company: number, path: string, input: object, idempotencyKey: string) {
    return this.http.post(this.url + path, { ...input, idempotencyKey }, companyScope(company));
  }

  period(company: number, id: string) {
    return this.read<{ periodId: string; balances: RecordedBalance[] }>(company, `/periods/${id}`);
  }

  result(company: number, id: string) { return this.read<RecordedResult>(company, `/results/${id}`); }

  record(company: number, id: string, input: PaymentTerms & { amount: string; method: PaymentMethod }, key: string) {
    return this.write(company, `/results/${id}`, input, key);
  }

  reverse(company: number, id: string, reason: string, key: string) {
    return this.write(company, `/movements/${id}/reverse`, { reason }, key);
  }

  confirm(company: number, id: string, input: PaymentTerms & { expectedBalances: ExpectedBalance[] }, key: string) {
    return this.write(company, `/periods/${id}/confirm`, input, key);
  }
}
