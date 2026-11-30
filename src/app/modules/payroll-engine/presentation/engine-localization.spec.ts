import { registerLocaleData } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import chineseLocale from '@angular/common/locales/zh';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { createPayrollMoneyFormatter } from '../../payroll/domain/payroll-format';
import english from '../i18n/messages.en.json';
import portuguese from '../i18n/messages.pt-AO.json';
import spanish from '../i18n/messages.es.json';
import chinese from '../i18n/messages.zh-Hans.json';
import { EngineEvidenceComponent } from './engine-evidence.component';
import { engineErrorMessage } from './engine-error';

describe('Payroll engine localization', () => {
  afterEach(() => clearTranslations());

  it('uses the same message IDs and placeholders in all four catalogues', () => {
    const ids = Object.keys(english).sort() as (keyof typeof english)[];
    const placeholders = (value: string) => (value.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [portuguese, spanish, chinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(ids);
      for (const id of ids) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(english[id]));
      }
    }
  });

  it('formats large amounts without rounding their recorded digits', () => {
    const en = createPayrollMoneyFormatter('en');
    const pt = createPayrollMoneyFormatter('pt-AO');
    expect(en('-1234567890123456.123456', 'AOA')).toBe('-1,234,567,890,123,456.123456 Kz');
    expect(pt('12345.60', 'AOA').replace(/\s+/g, ' ')).toBe('12 345,60 Kz');
  });

  it('shows translated evidence and retains the original formula for inspection', () => {
    registerLocaleData(chineseLocale, 'zh-Hans');
    loadTranslations(chinese);
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'zh-Hans' }] });
    const fixture = TestBed.createComponent(EngineEvidenceComponent);
    const formula = 'requested 1500.00; remaining 250.00';
    fixture.componentRef.setInput('evidence', {
      currency: 'AOA', lines: [{ code: 'DEDUCTION', type: 'DEDUCTION', amount: '1250.00', sourceReference: 'fixture:deduction', formula }],
      trace: { resultHash: 'result-hash' },
      issues: [{ severity: 'WARNING', code: 'DEDUCTION_PARTIALLY_APPLIED',
        message: 'The requested deduction exceeded the available payroll deduction limit.' }],
    });
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.textContent).toContain('薪资明细');
    expect(view.textContent).toContain('1,250.00 Kz');
    expect(view.textContent).toContain('申请扣款超出可用的薪资扣款限额。');
    expect(view.querySelector('[title="' + formula + '"]')?.textContent)
      .toContain('申请金额 1500.00 · 剩余金额 250.00');
    expect(view.textContent).toContain('result-hash');
  });

  it('translates the engine error code received from the API', () => {
    loadTranslations(spanish);
    const error = new HttpErrorResponse({ status: 422, error: { error: {
      code: 'INVALID_PERIOD', message: 'Calculation period is invalid.',
    } } });
    expect(engineErrorMessage(error)).toBe('El periodo del cálculo no es válido.');
  });
});
