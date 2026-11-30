import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { defaultMapping, previewImport, readCsv } from '../domain/attendance-import';
import english from '../i18n/messages.en.json';
import spanish from '../i18n/messages.es.json';
import portuguese from '../i18n/messages.pt-AO.json';
import chinese from '../i18n/messages.zh-Hans.json';
import { AttendanceApi } from '../infrastructure/attendance-api.service';
import { AttendanceEditorComponent } from './attendance-editor.component';
import { attendanceErrorMessage } from './attendance-error';

describe('Attendance localization', () => {
  afterEach(() => clearTranslations());

  it('provides matching Attendance IDs and placeholders in all four catalogues', () => {
    const ids = Object.keys(english).sort() as (keyof typeof english)[];
    const placeholders = (text: string) => (text.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [portuguese, spanish, chinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(ids);
      for (const id of ids) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(english[id]));
      }
    }
  });

  it('localizes CSV validations and preserves period closure counts', () => {
    loadTranslations(portuguese);
    const id = 'db42f487-c606-4926-af02-22ad9d75f984';
    const sheet = readCsv('employeeId,punchType,occurredAt\n' + id + ',UNKNOWN,2026-11-09T08:00:00Z');
    const preview = previewImport(sheet, defaultMapping(sheet.columns), []);
    expect(preview.errors).toEqual([{ row: 1, message: 'Use IN, OUT, BREAK_START ou BREAK_END.' }]);
    const error = new HttpErrorResponse({ status: 409, error: {
      error: { message: 'Cannot close period with 2 pending items, 3 uncalculated employee days and 4 stale calculations.' },
    } });
    expect(attendanceErrorMessage(error)).toBe(
      'O fecho do período está bloqueado. Itens pendentes: 2. Dias de trabalho por calcular: 3. Cálculos a actualizar: 4.');
  });

  it('renders translated controls for a manual punch', async () => {
    loadTranslations(spanish);
    TestBed.configureTestingModule({ providers: [{ provide: AttendanceApi, useValue: {} }] });
    const fixture = TestBed.createComponent(AttendanceEditorComponent);
    fixture.componentRef.setInput('request', { action: 'punch' });
    fixture.componentRef.setInput('company', 18);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.textContent).toContain('Fecha de trabajo (opcional)');
    expect(view.textContent).toContain('Tipo de fichaje');
    expect(view.querySelector('[name="employeeId"]')?.getAttribute('placeholder')).toBe('Identificador del trabajador');
  });

  it('preserves Unicode audit reasons in the API header', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    const purpose = 'Revisão de presenças · 考勤';
    TestBed.inject(AttendanceApi).audit(18, purpose, {}).subscribe();
    const request = http.expectOne(req => req.url === '/api/v1/audit/records');
    expect(request.request.headers.get('X-Audit-Purpose')).toBe('utf8:' + encodeURIComponent(purpose));
    request.flush({ data: { data: [], nextCursor: null, throughSequence: 0 } });
    http.verify();
  });
});
