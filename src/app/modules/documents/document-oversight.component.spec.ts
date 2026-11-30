import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import chineseLocale from '@angular/common/locales/zh';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { provideRouter } from '@angular/router';
import { DocumentOversightComponent } from './document-oversight.component';
import chinese from './i18n/oversight/messages.zh-Hans.json';

describe('Document oversight localization', () => {
  afterEach(() => clearTranslations());

  it('renders translated statuses, storage units and API errors for a company', async () => {
    registerLocaleData(chineseLocale, 'zh-Hans');
    loadTranslations(chinese);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: LOCALE_ID, useValue: 'zh-Hans' },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DocumentOversightComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const view = fixture.nativeElement as HTMLElement;
    const company = view.querySelector<HTMLInputElement>('input[name=company]')!;
    company.value = '18';
    company.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const submit = view.querySelector<HTMLButtonElement>('button[type=submit]')!;
    const endpoint = '/api/v1/platform/documents/18/overview';
    submit.click();
    http.expectOne(endpoint).flush({ data: {
      company: { id: 18, name: 'Empresa de Teste' },
      byStatus: { QUARANTINED: 1200, UPLOAD_FAILED: 2, FUTURE_STATUS: 1 },
      storage: { usedBytes: 1024, reservedBytes: 1, quotaBytes: 2048 },
    } });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(view.textContent).toContain('Empresa de Teste');
    expect(view.textContent).toContain('已隔离');
    expect(view.textContent).toContain('1,200');
    expect(view.textContent).toContain('上传失败');
    expect(view.textContent).toContain('未知状态（FUTURE_STATUS）');
    expect(view.textContent).toMatch(/1,024\s*字节/);

    submit.click();
    http.expectOne(endpoint).flush('Not Found', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(view.querySelector('[role=alert]')?.textContent).toContain('未找到所请求的企业。');
    http.verify();
  });
});
