import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { companyScope } from '../../../core/api/company-workspace-api';

export type CaseStatus = 'PREPARATION' | 'SUMMONS_DELIVERED' | 'INTERVIEW_RECORDED' | 'DECISION_RECORDED' | 'COMMUNICATION_COMPLETED' | 'ARCHIVED';
export type CaseAction = 'open' | 'edit' | 'deliver' | 'interview-notes' | 'interview' | 'decision' | 'communication' | 'archive';
export type DocumentKind = 'NOTICE' | 'SUMMONS' | 'MINUTES' | 'DECISION';
export interface DisciplinarySummary { id: string; employeeId: string; reference: string; status: CaseStatus; version: number; createdAt: string }
export interface DisciplinaryDocument { id: string; kind: DocumentKind; caseVersion: number; createdAt: string }
export interface CaseRevision { caseVersion: number; status: CaseStatus; actorId: number | null; createdAt: string }
export interface CaseAppointment { deliveryOn: string; interviewOn: string; interviewTime: string; location: string; method: string }
export interface DisciplinaryCase extends DisciplinarySummary {
  documents: DisciplinaryDocument[];
  data: {
    openedOn: string;
    preparation: { factsOn: string; knownOn: string; facts: string; qualification: string; holidays: string[]; summons?: CaseAppointment };
    delivery?: CaseAppointment;
    interview?: { heldOn: string; defense: string; evidence: string; participants: string };
    interviewNotes: { occurredOn: string; outcome: 'ABSENT' | 'ADJOURNED'; notes: string }[];
    decision?: { decidedOn: string; provenFacts: string; reasoning: string; outcome: string; responsible: string };
    communication?: { communicatedOn: string; method: string; evidence: string; unionReview: { status: 'NOT_APPLICABLE' | 'SENT'; reason?: string; sentOn?: string; evidence?: string } };
    archive?: { reason: string };
  };
}
interface Page<T> { rows: T[]; count: number }

@Injectable({ providedIn: 'root' })
export class DisciplinaryApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_CONFIG).apiBaseUrl + '/disciplinary';

  list(company: number, page: number) { return this.read<Page<DisciplinarySummary>>(company, '', { page, limit: 25 }); }
  case(company: number, id: string) { return this.read<DisciplinaryCase>(company, `/${id}`); }
  revisions(company: number, id: string, page: number) { return this.read<Page<CaseRevision>>(company, `/${id}/revisions`, { page, limit: 25 }); }

  save(company: number, action: CaseAction, input: object, row?: DisciplinarySummary) {
    const path = row ? `/${row.id}${action === 'edit' ? '' : `/${action}`}` : '';
    const body = row ? { ...input, expectedVersion: row.version } : input;
    return this.http.request<{ data: DisciplinarySummary }>(action === 'edit' ? 'PUT' : 'POST', this.base + path,
      { ...companyScope(company), body }).pipe(map(reply => reply.data));
  }

  capture(company: number, row: DisciplinarySummary, kind: DocumentKind) {
    return this.http.post<{ data: DisciplinaryDocument }>(`${this.base}/${row.id}/documents`,
      { expectedVersion: row.version, kind }, companyScope(company)).pipe(map(reply => reply.data));
  }

  document(company: number, id: string, document: string, format: 'PDF' | 'DOCX') {
    return this.http.get(`${this.base}/${id}/documents/${document}`, {
      ...companyScope(company), params: { format }, observe: 'response', responseType: 'blob',
    });
  }

  private read<T>(company: number, path: string, params?: Record<string, number>) {
    return this.http.get<{ data: T }>(this.base + path, { ...companyScope(company), params }).pipe(map(reply => reply.data));
  }
}
