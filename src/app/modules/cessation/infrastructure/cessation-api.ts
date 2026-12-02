import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { companyScope } from '../../../core/api/company-workspace-api';

export interface CessationKey { employeeId: string; endDate: string }
export interface CessationSources { admissionDate: string; salaryHistoryId: number; salaryEffectiveFrom: string; base: string }
export interface CessationService { fullMonths: number; completeYears: number; remainingMonths: number; indemnityYears: number; maxEffectiveMonths: number }
export interface CessationContext extends CessationKey { sources: CessationSources; service: CessationService; revision: number }
export interface GrossAmounts { unpaidGrossWages: string; otherCredits: string; noticeToWorker: string; employerCredit: string }
export interface GrossInput extends GrossAmounts {
  reason: string; effectiveMonths: number; documentationBasis: string; documents: string[]; confirmations: Record<string, boolean>;
  vacation: { vestedDays: string; proportionalDays: string; dailyValue: string; dailyValueBasis?: string };
  vacationGratuity: { percentage: string; paid: string }; christmasGratuity: { percentage: string; paid: string }; agreementAmount?: string;
}
interface GratuityBalance { proportional: string; paid: string; due: string; overpaid: string }
export interface GrossResult extends GrossAmounts {
  compensation: string; compensationBasis: string; unusedVacation: string; grossTotal: string;
  vacationGratuity: GratuityBalance; christmasGratuity: GratuityBalance;
  confirmedEffectiveMonths: number; suggestedProportionalVacationDays: number;
}
export type CreditType = 'NONE' | 'REMUNERATION' | 'DOCUMENTED_TRAVEL_REIMBURSEMENT';
export interface NetInput {
  month: string; taxTreatment: 'NORMAL_GROUP_A'; regime: 'GENERAL' | 'RETIRED';
  excludedCases: Record<string, boolean>; confirmations: Record<string, boolean>;
  unpaidWagesEvidence?: string; otherCredits: { type: CreditType; evidence?: string };
  otherDeductions: { amount: string; authorization?: string };
}
interface FiscalAmounts { inssBase: string; irtSubject: string; inssEmployee: string; inssEmployer: string; irt: string }
export interface FiscalMemory {
  calculationHash: string; input: NetInput; rule: { version: string }; closings: Array<{ runId: string; sequence: number }>;
  result: { gross: string; previous: FiscalAmounts & { irtBase: string }; current: FiscalAmounts; monthly: FiscalAmounts & { irtBase: string };
    afterTax: string; deductionLimit: string; otherDeductions: string; net: string; employerCredit: string };
}
export interface CessationPreparation {
  revision: number; input: GrossInput; result: GrossResult; kind: 'GROSS_CESSATION' | 'NET_CESSATION'; fiscalMemory: FiscalMemory | null;
}

@Injectable({ providedIn: 'root' })
export class CessationApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_CONFIG).apiBaseUrl + '/contract-cessations/';

  private path(key: CessationKey, suffix = '') { return `${this.base}${key.employeeId}/${key.endDate}${suffix}`; }
  private read<T>(company: number, key: CessationKey, suffix = '') {
    return this.http.get<{ data: T }>(this.path(key, suffix), companyScope(company)).pipe(map(reply => reply.data));
  }
  private write<T>(company: number, key: CessationKey, method: 'PUT' | 'POST', input: object, suffix = '') {
    return this.http.request<{ data: T }>(method, this.path(key, suffix), { ...companyScope(company), body: input }).pipe(map(reply => reply.data));
  }

  context(company: number, key: CessationKey) { return this.read<CessationContext>(company, key, '/context'); }
  get(company: number, key: CessationKey) { return this.read<{ preparation: CessationPreparation }>(company, key); }
  saveGross(company: number, key: CessationKey, expectedRevision: number, sources: CessationSources, input: GrossInput) {
    const { admissionDate, salaryHistoryId, base } = sources;
    return this.write<{ preparation: CessationPreparation }>(company, key, 'PUT', {
      expectedRevision, confirmedSources: { admissionDate, salaryHistoryId, base }, input,
    });
  }
  preview(company: number, key: CessationKey, expectedRevision: number, input: NetInput) {
    return this.write<{ revision: number; fiscalMemory: FiscalMemory }>(company, key, 'POST', { expectedRevision, input }, '/net/preview');
  }
  saveNet(company: number, key: CessationKey, expectedRevision: number, input: NetInput, calculationHash: string) {
    return this.write<{ preparation: CessationPreparation }>(company, key, 'POST', { expectedRevision, input, calculationHash }, '/net');
  }
  pdf(company: number, key: CessationKey, revision: number) {
    return this.http.get(this.path(key, '/net/pdf'), { ...companyScope(company), params: { revision }, observe: 'response', responseType: 'blob' });
  }
}
