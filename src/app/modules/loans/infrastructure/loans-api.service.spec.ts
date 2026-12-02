import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoansApi } from './loans-api.service';

describe('Loan lifecycle API', () => {
  it('scopes installment suspension and reversal with the operator reason', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(LoansApi);
    const http = TestBed.inject(HttpTestingController);
    api.installmentStatus(18, 'loan', 'installment', 'SUSPEND', 'Reviewed').subscribe();
    const suspend = http.expectOne('/api/v1/loans/loan/installments/installment/status');
    expect(suspend.request.headers.get('X-Company-Id')).toBe('18');
    expect(suspend.request.body).toEqual({ action: 'SUSPEND', reason: 'Reviewed' });
    suspend.flush({ data: {} });

    api.reverseRepayment(18, 'loan', 'movement', 'REV-01', 'Duplicate payment').subscribe();
    const reverse = http.expectOne('/api/v1/loans/loan/repayments/movement/reverse');
    expect(reverse.request.headers.get('X-Company-Id')).toBe('18');
    expect(reverse.request.body).toEqual({ reversalReference: 'REV-01', reason: 'Duplicate payment' });
    reverse.flush({ data: {} });
    http.verify();
  });
});
