import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { routes } from '../../app.routes';
import { AuthSessionStore } from '../auth/application/auth-session.store';
import portuguese from './i18n/messages.pt-AO.json';

describe('Platform identity administration', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    clearTranslations();
    http.verify();
  });

  function signIn(role: string) {
    const claims = btoa(JSON.stringify({ sub: '9', sessionId: '4', roles: [role], permissions: [], exp: 4102444800, type: 'access' }));
    TestBed.inject(AuthSessionStore).accept({ accessToken: 'header.' + claims + '.signature' });
  }

  it('rejects direct navigation from company administrators', async () => {
    signIn('ADMIN');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/identity/users');
    expect(TestBed.inject(Router).url).toContain('/access-denied');
    http.expectNone(req => req.url.startsWith('/api/v1/identity/admin'));
  });

  it('loads the disabled identities filter for a platform administrator', async () => {
    loadTranslations(portuguese);
    signIn('SUPER_ADMIN');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/identity/disabled');
    const list = http.expectOne(req => req.url === '/api/v1/identity/admin/identities');
    expect(list.request.params.get('disabled')).toBe('true');
    list.flush({ data: [], page: 1, limit: 25, total: 0 });
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Nenhuma identidade corresponde à pesquisa.');
    expect(harness.routeNativeElement?.textContent).toContain('Identidades: 0 · Página 1');
  });

  it('renders an account status and the result of revoking sessions in Portuguese', async () => {
    loadTranslations(portuguese);
    signIn('SUPER_ADMIN');
    const endpoint = '/api/v1/identity/admin/identities';
    const identity = {
      id: 7, name: 'Maria Gomes', email: 'maria@example.test', status: 'ACTIVE', disabledAt: null,
      createdAt: '2026-01-01T00:00:00Z', emailVerifiedAt: '2026-01-01T00:00:00Z',
    };
    const page = { data: [identity], page: 1, limit: 25, total: 1 };
    const details = { ...identity, activeSessions: 2, protectedAccount: false };
    const harness = await RouterTestingHarness.create('/identity/users');
    http.expectOne(req => req.url === endpoint).flush(page);
    await harness.fixture.whenStable();
    harness.detectChanges();
    const view = harness.routeNativeElement!;
    expect(view.querySelector('tbody')?.textContent).toContain('Activa');

    view.querySelector<HTMLButtonElement>('tbody button')!.click();
    http.expectOne(endpoint + '/7').flush({ data: details });
    await harness.fixture.whenStable();
    harness.detectChanges();
    const revoke = Array.from(view.querySelectorAll('button')).find(button => button.textContent?.trim() === 'Revogar todas as sessões')!;
    revoke.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    const reason = view.querySelector('textarea')!;
    reason.value = 'Revisão de acessos';
    reason.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const confirm = reason.form!.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(confirm.textContent?.trim()).toBe('Confirmar revogação das sessões');
    confirm.click();
    const revokeRequest = http.expectOne(endpoint + '/7/revoke-sessions');
    expect(revokeRequest.request.body).toEqual({ reason: 'Revisão de acessos' });
    revokeRequest.flush({ data: { ...identity, revoked: 2 } });
    await Promise.resolve();
    http.expectOne(endpoint + '/7').flush({ data: { ...details, activeSessions: 0 } });
    await new Promise(resolve => setTimeout(resolve));
    http.expectOne(req => req.url === endpoint).flush(page);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(view.textContent).toContain('Sessões revogadas: 2.');
  });
});
