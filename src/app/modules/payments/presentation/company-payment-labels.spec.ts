import { HttpErrorResponse } from '@angular/common/http';
import { clearTranslations, loadTranslations } from '@angular/localize';
import { money } from '../../../shared/utils/format-money';
import english from '../i18n/company/messages.en.json';
import portuguese from '../i18n/company/messages.pt-AO.json';
import spanish from '../i18n/company/messages.es.json';
import chinese from '../i18n/company/messages.zh-Hans.json';
import { companyPaymentColumn, companyPaymentError, companyPaymentLabel } from './company-payment-labels';

describe('Company payments localization', () => {
  afterEach(() => clearTranslations());

  it('keeps the same messages and placeholders across all four catalogues', () => {
    const ids = Object.keys(english) as (keyof typeof english)[];
    const placeholders = (text: string) => (text.match(/\{\$[A-Z_]+\}/g) ?? []).sort();
    for (const catalogue of [portuguese, spanish, chinese]) {
      expect(Object.keys(catalogue).sort()).toEqual([...ids].sort());
      for (const id of ids) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(english[id]));
      }
    }
  });

  it('translates display labels while preserving provider-defined capability codes', () => {
    loadTranslations(chinese);
    expect(companyPaymentLabel('SUBMISSION_UNKNOWN')).toBe('提交状态未知');
    expect(companyPaymentLabel('STATUS_QUERY')).toBe('状态查询');
    expect(companyPaymentLabel('ACME_BATCH_STATUS_V2')).toBe('ACME_BATCH_STATUS_V2');
    expect(companyPaymentColumn({ key: 'providerReference', label: 'Bank reference' }).label).toBe('银行参考号');
  });

  it('shows translated conflict and uncertain submission messages', () => {
    loadTranslations(spanish);
    const conflict = new HttpErrorResponse({
      status: 409,
      error: { error: { message: 'A payment batch cannot mix currencies.' } },
    });
    expect(companyPaymentError(conflict)).toBe('El lote de pagos solo puede contener una moneda.');
    const interrupted = new HttpErrorResponse({ status: 0 });
    expect(companyPaymentError(interrupted, true)).toBe(
      'Consulte el estado registrado y confírmelo con el proveedor antes de volver a enviar el pago.',
    );
  });

  it('uses the active number conventions without losing cents on large bank amounts', () => {
    const value = '9007199254740993.01';
    expect(money(value, 'AOA', 'pt-AO').replace(/\s+/g, ' ')).toBe('9 007 199 254 740 993,01 AOA');
    expect(money(value, 'AOA', 'zh-Hans').replace(/\s+/g, ' ')).toBe('AOA 9,007,199,254,740,993.01');
  });
});
