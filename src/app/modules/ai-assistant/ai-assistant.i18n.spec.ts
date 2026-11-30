import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import spanishLocale from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AI_ASSISTANT_ROUTES } from './ai-assistant.routes';
import spanish from './i18n/messages.es.json';

describe('AI assistant localization', () => {
  afterEach(() => clearTranslations());

  it('translates the provider editor and API errors while retaining the submitted status code', async () => {
    registerLocaleData(spanishLocale);
    loadTranslations(spanish);
    TestBed.configureTestingModule({ providers: [
      provideRouter([{ path: 'ai-assistant', children: AI_ASSISTANT_ROUTES }]),
      provideHttpClient(), provideHttpClientTesting(), { provide: LOCALE_ID, useValue: 'es' },
    ] });
    const http = TestBed.inject(HttpTestingController);
    const endpoint = '/api/v1/ai-assistant/admin/providers';
    const harness = await RouterTestingHarness.create('/ai-assistant/providers');
    http.expectOne(req => req.url === endpoint).flush({ data: {
      items: [{ id: 'provider-1', name: 'Example AI', code: 'EXAMPLE', status: 'ACTIVE', timeoutMs: 30000, priority: 100 }],
      page: 1, limit: 25, total: 1,
    } });
    harness.detectChanges();
    const view = harness.routeNativeElement!;
    const edit = view.querySelector<HTMLButtonElement>('button[aria-label="Editar proveedor Example AI"]')!;
    edit.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const select = view.querySelector<HTMLSelectElement>('select[name=status]')!;
    expect(select.selectedOptions[0].textContent?.trim()).toBe('Activo');
    select.value = 'DISABLED';
    select.dispatchEvent(new Event('change'));
    harness.detectChanges();
    view.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    const update = http.expectOne(endpoint + '/provider-1');
    expect(update.request.body.status).toBe('DISABLED');
    update.flush({ error: { message: 'Select another default model before disabling this provider.' } },
      { status: 409, statusText: 'Conflict' });
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(view.querySelector('[role=alert]')?.textContent)
      .toContain('Seleccione otro modelo predeterminado antes de desactivar este proveedor.');
    http.verify();
  });
});
