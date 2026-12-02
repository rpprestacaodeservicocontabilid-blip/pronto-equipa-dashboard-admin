import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CompanyAccessApi } from './company-access-api';

describe('CompanyAccessApi', () => {
  let api: CompanyAccessApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(CompanyAccessApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the active preference through the authenticated account endpoint', () => {
    let selected: number | undefined;
    api.select(24).subscribe(id => selected = id);
    const request = http.expectOne('/api/v1/companies/active');
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.has('X-Company-Id')).toBeFalse();
    expect(request.request.body).toEqual({ companyId: 24 });
    request.flush({ data: { companyId: 24 } });
    expect(selected).toBe(24);
  });

  it('keeps member and invitation management scoped to the selected company', () => {
    api.members(24, 2).subscribe();
    const members = http.expectOne(request => request.url === '/api/v1/company/membros');
    expect(members.request.headers.get('X-Company-Id')).toBe('24');
    expect(members.request.params.get('page')).toBe('2');
    members.flush({ data: [], pagination: { page: 2, limit: 20, total: 20, totalPages: 1 } });

    api.invite(42, 'recipient@example.test', 5).subscribe();
    const invite = http.expectOne('/api/v1/company/invitations');
    expect(invite.request.headers.get('X-Company-Id')).toBe('42');
    expect(invite.request.body).toEqual({ email: 'recipient@example.test', roleId: 5 });
    invite.flush({ success: true });
  });

  it('accepts an invitation in the personal inbox without inheriting company context', () => {
    api.decide('invite-id', 'accept').subscribe();
    const request = http.expectOne('/api/v1/companies/invitations/invite-id/accept');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('X-Company-Id')).toBeFalse();
    request.flush({ success: true });
  });
});
