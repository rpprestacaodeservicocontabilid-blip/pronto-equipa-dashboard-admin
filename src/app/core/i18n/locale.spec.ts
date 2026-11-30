import { clearTranslations, loadTranslations } from '@angular/localize';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import portuguese from './messages.pt-AO.json';
import spanish from './messages.es.json';
import chinese from './messages.zh-Hans.json';
import leavePortuguese from '../../modules/leave/i18n/messages.pt-AO.json';
import leaveEnglish from '../../modules/leave/i18n/messages.en.json';
import leaveSpanish from '../../modules/leave/i18n/messages.es.json';
import leaveChinese from '../../modules/leave/i18n/messages.zh-Hans.json';
import tenancyEnglish from '../../modules/tenancy/i18n/messages.en.json';
import tenancyPortuguese from '../../modules/tenancy/i18n/messages.pt-AO.json';
import tenancySpanish from '../../modules/tenancy/i18n/messages.es.json';
import tenancyChinese from '../../modules/tenancy/i18n/messages.zh-Hans.json';
import identityEnglish from '../../modules/identity/i18n/messages.en.json';
import identityPortuguese from '../../modules/identity/i18n/messages.pt-AO.json';
import identitySpanish from '../../modules/identity/i18n/messages.es.json';
import identityChinese from '../../modules/identity/i18n/messages.zh-Hans.json';
import oversightEnglish from '../../modules/documents/i18n/oversight/messages.en.json';
import oversightPortuguese from '../../modules/documents/i18n/oversight/messages.pt-AO.json';
import oversightSpanish from '../../modules/documents/i18n/oversight/messages.es.json';
import oversightChinese from '../../modules/documents/i18n/oversight/messages.zh-Hans.json';
import aiEnglish from '../../modules/ai-assistant/i18n/messages.en.json';
import aiPortuguese from '../../modules/ai-assistant/i18n/messages.pt-AO.json';
import aiSpanish from '../../modules/ai-assistant/i18n/messages.es.json';
import aiChinese from '../../modules/ai-assistant/i18n/messages.zh-Hans.json';
import { initializeLocale } from './locale';

@Component({
  template: '<p i18n="@@platform-administration">Platform administration</p>',
})
class TranslatedHeading {}

@Component({
  template: '<p i18n="@@leave-value-requests-page-value-value">{{ total }} requests · Page {{ page }} / {{ pages }}</p>',
})
class TranslatedLeavePagination {
  protected readonly total = 12;
  protected readonly page = 2;
  protected readonly pages = 3;
}

describe('Application translations', () => {
  afterEach(() => clearTranslations());

  it('renders an Angular template from the Portuguese catalogue', () => {
    loadTranslations(portuguese);
    const fixture = TestBed.createComponent(TranslatedHeading);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('Administração da plataforma');
  });

  it('provides identical message IDs for all translated locales', () => {
    expect(Object.keys(spanish).sort()).toEqual(Object.keys(portuguese).sort());
    expect(Object.keys(chinese).sort()).toEqual(Object.keys(portuguese).sort());
  });

  it('provides the same Leave message IDs and placeholders in all four catalogues', () => {
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [leavePortuguese, leaveSpanish, leaveChinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(Object.keys(leaveEnglish).sort());
      for (const id of Object.keys(leaveEnglish) as (keyof typeof leaveEnglish)[]) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(leaveEnglish[id]));
      }
    }
  });

  it('renders Leave pagination with translated labels and all three values', () => {
    loadTranslations(leavePortuguese);
    const fixture = TestBed.createComponent(TranslatedLeavePagination);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('Pedidos: 12 · Página 2 / 3');
  });

  it('provides the same Tenancy message IDs and placeholders in all four catalogues', () => {
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [tenancyPortuguese, tenancySpanish, tenancyChinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(Object.keys(tenancyEnglish).sort());
      for (const id of Object.keys(tenancyEnglish) as (keyof typeof tenancyEnglish)[]) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(tenancyEnglish[id]));
      }
    }
  });

  it('provides the same Identity message IDs and placeholders in all four catalogues', () => {
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [identityPortuguese, identitySpanish, identityChinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(Object.keys(identityEnglish).sort());
      for (const id of Object.keys(identityEnglish) as (keyof typeof identityEnglish)[]) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(identityEnglish[id]));
      }
    }
  });

  it('provides identical Document Oversight message IDs and placeholders across languages', () => {
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [oversightPortuguese, oversightSpanish, oversightChinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(Object.keys(oversightEnglish).sort());
      for (const id of Object.keys(oversightEnglish) as (keyof typeof oversightEnglish)[]) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(oversightEnglish[id]));
      }
    }
  });

  it('provides identical AI assistant message IDs and placeholders across languages', () => {
    const placeholders = (message: string) => (message.match(/\{\$[A-Z0-9_]+\}/g) ?? []).sort();
    for (const catalogue of [aiPortuguese, aiSpanish, aiChinese]) {
      expect(Object.keys(catalogue).sort()).toEqual(Object.keys(aiEnglish).sort());
      for (const id of Object.keys(aiEnglish) as (keyof typeof aiEnglish)[]) {
        expect(placeholders(catalogue[id])).withContext(id).toEqual(placeholders(aiEnglish[id]));
      }
    }
  });

  it('loads the selected locale from the shared and feature catalogues at bootstrap', async () => {
    const originalUrl = location.href;
    const originalTitle = document.title;
    const originalLanguage = document.documentElement.lang;
    const storedLocale = localStorage.getItem('prontoequipas.locale');
    try {
      const url = new URL(originalUrl);
      url.searchParams.set('language', 'es');
      history.replaceState(history.state, '', url);
      await initializeLocale();

      expect(document.documentElement.lang).toBe('es');
      expect(document.title).toBe('Administración de la plataforma | PRONTOEQUIPAS');
      expect($localize`:@@contracts-contract-types:Contract types`).toBe('Tipos de contrato');
      expect($localize`:@@organization-organization-hierarchy:Organization hierarchy`).toBe('Jerarquía de la organización');
      expect($localize`:@@employees-registration-queue:Registration queue`).toBe('Cola de altas');
      expect($localize`:@@leave-leave:Leave`).toBe('Vacaciones y permisos');
      expect($localize`:@@attendance-attendance:Attendance`).toBe('Asistencia');
      expect($localize`:@@payroll-engine-payroll-engine:Payroll engine`).toBe('Motor de cálculo de nómina');
      expect($localize`:@@company-payments-title:Company payments`).toBe('Pagos de la empresa');
      expect($localize`:@@tenancy-company-profile:Company profile`).toBe('Perfil de la empresa');
      expect($localize`:@@identity-title:Identity`).toBe('Identidad');
      expect($localize`:@@document-oversight-title:Document oversight`).toBe('Supervisión de documentos');
      expect($localize`:@@ai-assistant-ai-assistant:AI assistant`).toBe('Asistente de IA');
      expect($localize`:@@company-payslips-module-name:Company payslips`).toBe('Recibos de pago de la empresa');
      expect($localize`:@@reports-company-module-name:Company reports`).toBe('Informes de la empresa');

      clearTranslations();
      localStorage.removeItem('prontoequipas.locale');
      await initializeLocale();
      expect(document.documentElement.lang).toBe('pt-AO');
      expect($localize`:@@organization-organization:Organization`).toBe('Organização');
      expect($localize`:@@leave-leave:Leave`).toBe('Férias e licenças');
      expect($localize`:@@attendance-attendance:Attendance`).toBe('Presenças');
      expect($localize`:@@payroll-engine-payroll-engine:Payroll engine`).toBe('Motor de cálculo salarial');
      expect($localize`:@@company-payments-title:Company payments`).toBe('Pagamentos da empresa');
      expect($localize`:@@tenancy-company-profile:Company profile`).toBe('Perfil da empresa');
      expect($localize`:@@identity-title:Identity`).toBe('Identidade');
      expect($localize`:@@document-oversight-title:Document oversight`).toBe('Supervisão de documentos');
      expect($localize`:@@ai-assistant-ai-assistant:AI assistant`).toBe('Assistente de IA');
      expect($localize`:@@company-payslips-module-name:Company payslips`).toBe('Recibos de pagamento da empresa');
      expect($localize`:@@reports-company-module-name:Company reports`).toBe('Relatórios da empresa');

      clearTranslations();
      url.searchParams.set('language', 'zh-Hans');
      history.replaceState(history.state, '', url);
      await initializeLocale();
      expect($localize`:@@organization-organization:Organization`).toBe('组织');
      expect($localize`:@@leave-leave:Leave`).toBe('休假');
      expect($localize`:@@attendance-attendance:Attendance`).toBe('考勤');
      expect($localize`:@@payroll-engine-payroll-engine:Payroll engine`).toBe('薪资计算引擎');
      expect($localize`:@@company-payments-title:Company payments`).toBe('企业付款');
      expect($localize`:@@tenancy-company-profile:Company profile`).toBe('企业资料');
      expect($localize`:@@identity-title:Identity`).toBe('身份管理');
      expect($localize`:@@document-oversight-title:Document oversight`).toBe('文档监督');
      expect($localize`:@@ai-assistant-ai-assistant:AI assistant`).toBe('人工智能助手');
      expect($localize`:@@company-payslips-module-name:Company payslips`).toBe('公司工资单');
      expect($localize`:@@reports-company-module-name:Company reports`).toBe('公司报告');

      clearTranslations();
      url.searchParams.set('language', 'en');
      history.replaceState(history.state, '', url);
      await initializeLocale();
      expect($localize`:@@organization-organization:Organization`).toBe('Organization');
      expect($localize`:@@leave-leave:Leave`).toBe('Leave');
      expect($localize`:@@attendance-attendance:Attendance`).toBe('Attendance');
      expect($localize`:@@payroll-engine-payroll-engine:Payroll engine`).toBe('Payroll engine');
      expect($localize`:@@company-payments-title:Company payments`).toBe('Company payments');
      expect($localize`:@@tenancy-company-profile:Company profile`).toBe('Company profile');
      expect($localize`:@@identity-title:Identity`).toBe('Identity');
      expect($localize`:@@document-oversight-title:Document oversight`).toBe('Document oversight');
      expect($localize`:@@ai-assistant-ai-assistant:AI assistant`).toBe('AI assistant');
      expect($localize`:@@company-payslips-module-name:Company payslips`).toBe('Company payslips');
      expect($localize`:@@reports-company-module-name:Company reports`).toBe('Company reports');
    } finally {
      history.replaceState(history.state, '', originalUrl);
      document.title = originalTitle;
      document.documentElement.lang = originalLanguage;
      if (storedLocale === null) localStorage.removeItem('prontoequipas.locale');
      else localStorage.setItem('prontoequipas.locale', storedLocale);
    }
  });

  it('renders runtime labels in Spanish, Mandarin and the English source', () => {
    const label = () => $localize`:@@platform-administration:Platform administration`;
    loadTranslations(spanish);
    expect(label()).toBe('Administración de la plataforma');
    loadTranslations(chinese);
    expect(label()).toBe('平台管理');
    clearTranslations();
    expect(label()).toBe('Platform administration');
  });
});
