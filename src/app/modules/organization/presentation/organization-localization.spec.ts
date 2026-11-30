import { HttpErrorResponse } from '@angular/common/http';
import { clearTranslations, loadTranslations } from '@angular/localize';
import portuguese from '../i18n/messages.pt-AO.json';
import spanish from '../i18n/messages.es.json';
import chinese from '../i18n/messages.zh-Hans.json';
import english from '../i18n/messages.en.json';
import { organizationAuditAction, organizationAuditResource } from './organization-api-labels';
import { organizationErrorMessage } from './organization-display';

describe('Organization localization', () => {
  afterEach(() => clearTranslations());

  it('provides the same Organization message IDs and placeholders in all four catalogues', () => {
    const ids = Object.keys(english).sort() as (keyof typeof english)[];
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    expect(ids.every(id => id.startsWith('organization-'))).toBeTrue();
    expect(placeholders(english['organization-allocation-total'])).toEqual(['{$INTERPOLATION}']);
    expect(placeholders(english['organization-allocation-total-required'])).toEqual([]);
    for (const catalogue of [portuguese, spanish, chinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(ids);
      for (const id of ids) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(english[id]));
      }
    }
  });

  it('localizes audit records returned by the API in all four languages', () => {
    const action = 'organization.department.moved';
    expect(organizationAuditAction(action)).toBe('Department · Move in hierarchy');
    loadTranslations(portuguese);
    expect(organizationAuditAction(action)).toBe('Departamento · Mudança na hierarquia');
    loadTranslations(spanish);
    expect(organizationAuditAction(action)).toBe('Departamento · Traslado en la jerarquía');
    loadTranslations(chinese);
    expect(organizationAuditAction(action)).toBe('部门 · 层级移动');
    expect(organizationAuditResource('cost_allocation_batch')).toBe('成本分摊');
    expect(organizationAuditAction('organization.department.unknown')).toBe('organization.department.unknown');
  });

  it('keeps the remedy of a known validation error when translated', () => {
    loadTranslations(portuguese);
    const error = new HttpErrorResponse({
      status: 409,
      error: { error: { message: 'Code already exists for this organizational resource.' } },
    });
    expect(organizationErrorMessage(error)).toBe('O código já está em uso neste tipo de registo.');
  });

  it('localizes the allocation validation and sign-in errors', () => {
    const allocation = new HttpErrorResponse({
      status: 422,
      error: { error: { message: 'Cost allocation percentages must total exactly 100%.' } },
    });
    const session = new HttpErrorResponse({ status: 401, error: 'Unauthorized' });
    loadTranslations(portuguese);
    expect(organizationErrorMessage(allocation)).toBe('As percentagens de distribuição de custos devem somar exactamente 100%.');
    loadTranslations(spanish);
    expect(organizationErrorMessage(session)).toBe('Vuelva a iniciar sesión para continuar.');
    loadTranslations(chinese);
    expect(organizationErrorMessage(allocation)).toBe('成本分摊比例之和必须恰好为 100%。');
    clearTranslations();
    loadTranslations(english);
    expect(organizationErrorMessage(session)).toBe('Sign in again to continue.');
  });
});
