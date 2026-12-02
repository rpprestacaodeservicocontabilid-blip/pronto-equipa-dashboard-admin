import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LeaveRequest } from '../domain/leave.models';
import { LeaveApi } from './leave-api.service';

describe('Leave API', () => {
  let api: LeaveApi;
  let requests: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(LeaveApi);
    requests = TestBed.inject(HttpTestingController);
  });

  afterEach(() => requests.verify());

  it('keeps reservation and usage separate and sends version and idempotency on approval', () => {
    const draft = { id: 'request-1', version: 3, status: 'PENDING_APPROVAL' } as LeaveRequest;
    api.act(18, draft, 'approve', { comments: 'Approved' }, 'attempt-1').subscribe(row => expect(row.status).toBe('APPROVED'));
    const approved = requests.expectOne('/api/v1/leave/requests/request-1/approve');
    expect(approved.request.headers.get('X-Company-Id')).toBe('18');
    expect(approved.request.headers.get('Idempotency-Key')).toBe('attempt-1');
    expect(approved.request.body).toEqual({ expectedVersion: 3, comments: 'Approved' });
    approved.flush({ data: { ...draft, status: 'APPROVED', version: 4 } });

    api.act(18, { ...draft, status: 'APPROVED', version: 4 }, 'complete', { usedDays: 2 }, 'attempt-2').subscribe();
    const completed = requests.expectOne('/api/v1/leave/requests/request-1/complete');
    expect(completed.request.body).toEqual({ expectedVersion: 4, usedDays: 2 });
    expect(completed.request.headers.get('Idempotency-Key')).toBe('attempt-2');
    completed.flush({ data: { ...draft, status: 'COMPLETED', version: 5 } });
  });

  it('checks only the requested worker, range and optional request exclusion in the active company', () => {
    api.conflicts(24, 'worker-1', { startDate: '2026-11-02', endDate: '2026-11-04' }, 'request-1').subscribe();
    const request = requests.expectOne(candidate => candidate.url.endsWith('/leave/planning/conflicts'));
    expect(request.request.headers.get('X-Company-Id')).toBe('24');
    expect(request.request.params.get('employeeId')).toBe('worker-1');
    expect(request.request.params.get('excludeRequestId')).toBe('request-1');
    request.flush({ data: [] });
  });

  it('keeps the editable requested days distinct from the company calendar suggestion', () => {
    const range = { startDate: '2026-03-02', endDate: '2026-03-08' };
    api.suggestDays(24, range).subscribe(result => expect(result.suggestedDays).toBe(5));
    const suggestion = requests.expectOne(req => req.url.endsWith('/leave/requests/suggest-days'));
    expect(suggestion.request.params.get('startDate')).toBe(range.startDate);
    expect(suggestion.request.headers.get('X-Company-Id')).toBe('24');
    suggestion.flush({ data: { suggestedDays: 5 } });

    api.create(24, { employeeId: 'worker', leaveType: 'ANNUAL', reason: 'Test notes',
      segments: [{ ...range, days: 4 }] }).subscribe();
    const draft = requests.expectOne('/api/v1/leave/requests');
    expect(draft.request.body.segments).toEqual([{ ...range, days: 4 }]);
    draft.flush({ data: { id: 'request' } });
  });

  it('queries the annual balance and uses the selected year for a signed adjustment', () => {
    api.balance(24, 'account', 2026).subscribe();
    const balance = requests.expectOne(req => req.url.endsWith('/leave/accounts/account/balance'));
    expect(balance.request.params.get('year')).toBe('2026');
    balance.flush({ data: { accountId: 'account', year: 2026 } });

    api.adjust(24, 'account', -2, 'Documented correction', null, 2026).subscribe();
    const adjustment = requests.expectOne('/api/v1/leave/accounts/account/adjustments');
    expect(adjustment.request.body).toEqual({ days: -2, reason: 'Documented correction', referenceId: null, year: 2026 });
    adjustment.flush({ data: { movementId: 1 } });
  });

  it('preserves Unicode audit reasons in the HTTP header', () => {
    const reason = 'Revisão de férias · 休假';
    api.audit(24, reason).subscribe();
    const request = requests.expectOne(candidate => candidate.url.endsWith('/audit/records'));
    expect(request.request.headers.get('X-Audit-Purpose')).toBe('utf8:' + encodeURIComponent(reason));
    request.flush({ data: { data: [], nextCursor: null, throughSequence: 0 } });
  });
});
