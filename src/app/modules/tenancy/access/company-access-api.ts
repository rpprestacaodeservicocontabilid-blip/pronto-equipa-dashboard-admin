import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { ApiPage, CompanyDetails, CompanyIdentification, companyScope } from '../../../core/api/company-workspace-api';

export interface CompanyRole { id: number; name: string }
export interface Member {
  id: number; userId: number; userName: string | null; userEmail: string | null;
  roleId: number; roleName: string | null; status: string;
}
export interface Invitation {
  id: string; companyId: number; roleId: number; email: string; expiresAt: string;
  companyName?: string; roleName?: string;
  status: 'PENDING' | 'EXPIRED' | 'REVOKED' | 'ACCEPTED' | 'DECLINED';
}
export type InvitationResponse = 'accept' | 'decline';
export interface CompanyBankDetails {
  bankName: string | null; accountName: string | null; accountNumber: string | null; iban: string | null;
}
export const ACCESS_PAGE_SIZE = 20;

@Injectable({ providedIn: 'root' })
export class CompanyAccessApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_CONFIG).apiBaseUrl;

  active() {
    return this.http.get<{ data: { companyId: number | null } }>(this.base + '/companies/active')
      .pipe(map(result => result.data.companyId));
  }

  select(companyId: number) {
    return this.http.put<{ data: { companyId: number } }>(this.base + '/companies/active', { companyId })
      .pipe(map(result => result.data.companyId));
  }

  inbox(page: number) {
    return this.http.get<{ data: Invitation[] }>(this.base + '/companies/invitations', { params: this.offset(page) })
      .pipe(map(result => result.data));
  }

  decide(id: string, action: InvitationResponse) {
    return this.http.post(this.base + '/companies/invitations/' + id + '/' + action, {});
  }

  roles(companyId: number) {
    return this.http.get<{ data: CompanyRole[] }>(this.base + '/company/roles', companyScope(companyId))
      .pipe(map(result => result.data));
  }

  members(companyId: number, page: number) {
    return this.http.get<ApiPage<Member>>(this.base + '/company/membros', {
      ...companyScope(companyId), params: { page, limit: ACCESS_PAGE_SIZE },
    });
  }

  updateMember(companyId: number, memberId: number, changes: { roleId?: number; status?: 'ACTIVE' | 'SUSPENDED' }) {
    return this.http.patch(this.base + '/company/membros/' + memberId, changes, companyScope(companyId));
  }

  removeMember(companyId: number, memberId: number) {
    return this.http.delete(this.base + '/company/membros/' + memberId, companyScope(companyId));
  }

  invitations(companyId: number, page: number) {
    return this.http.get<{ data: Invitation[] }>(this.base + '/company/invitations', {
      ...companyScope(companyId), params: this.offset(page),
    }).pipe(map(result => result.data));
  }

  invite(companyId: number, email: string, roleId: number) {
    return this.http.post(this.base + '/company/invitations', { email, roleId }, companyScope(companyId));
  }

  revoke(companyId: number, id: string) {
    return this.http.post(this.base + '/company/invitations/' + id + '/revoke', {}, companyScope(companyId));
  }

  updateCompany(companyId: number, profile: {
    name: string; nif: string | null; email: string | null; phone: string | null; profile: CompanyIdentification;
  }) {
    return this.http.patch<{ data: CompanyDetails }>(this.base + '/company', profile, companyScope(companyId))
      .pipe(map(result => result.data));
  }

  bankDetails(companyId: number) {
    return this.http.get<{ data: CompanyBankDetails | null }>(this.base + '/company/bank-details', companyScope(companyId))
      .pipe(map(result => result.data));
  }

  updateBankDetails(companyId: number, details: CompanyBankDetails) {
    return this.http.put(this.base + '/company/bank-details', details, companyScope(companyId));
  }

  private offset(page: number) {
    return { limit: ACCESS_PAGE_SIZE, offset: (page - 1) * ACCESS_PAGE_SIZE };
  }
}
