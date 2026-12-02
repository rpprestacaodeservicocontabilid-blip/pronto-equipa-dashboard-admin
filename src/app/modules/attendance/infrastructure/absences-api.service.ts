import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { companyScope } from '../../../core/api/company-workspace-api';
import { Absence, AbsenceAlert, AbsenceEffect, AbsenceFields, AbsenceHistory, AbsenceReview, AbsenceStatus } from '../domain/absence.models';

@Injectable({ providedIn: 'root' })
export class AbsencesApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_CONFIG).apiBaseUrl + '/attendance/absences';

  list(company: number, page: number, employeeId: string) {
    return this.read<{ items: Absence[]; total: number }>(company, '', { page, limit: 25, ...(employeeId ? { employeeId } : {}) });
  }
  detail(company: number, id: string) { return this.read<AbsenceHistory>(company, '/' + id); }
  alerts(company: number, employeeId: string) { return this.read<AbsenceAlert>(company, '/alerts/' + employeeId); }
  save(company: number, employeeId: string, fields: AbsenceFields, absence?: Absence) {
    return absence ? this.write(company, '/' + absence.id, 'PUT', { ...fields, expectedVersion: absence.version })
      : this.write(company, '', 'POST', { ...fields, employeeId });
  }
  decide(company: number, absence: Absence, status: Exclude<AbsenceStatus, 'PENDING'>) {
    return this.write(company, '/' + absence.id + '/decisions', 'POST', { status, expectedVersion: absence.version });
  }
  effect(company: number, absence: Absence, effect: AbsenceEffect) {
    return this.write(company, '/' + absence.id + '/effect', 'PATCH', { effect, expectedVersion: absence.version });
  }
  confirm(company: number, absence: Absence, review: AbsenceReview) {
    return this.write(company, '/' + absence.id + '/conferences', 'POST', { ...review, expectedVersion: absence.version });
  }
  private read<T>(company: number, path: string, params?: Record<string, string | number>) {
    return this.http.get<{ data: T }>(this.base + path, { ...companyScope(company), params }).pipe(map(result => result.data));
  }
  private write(company: number, path: string, method: string, body: object) {
    return this.http.request<{ data: { id: string } }>(method, this.base + path, { ...companyScope(company), body })
      .pipe(map(result => result.data));
  }
}
