import { registerLocaleData } from '@angular/common';
import portuguese from '@angular/common/locales/pt-AO';
import spanish from '@angular/common/locales/es';
import chinese from '@angular/common/locales/zh';
import { loadTranslations } from '@angular/localize';

export const LANGUAGES = [
  { id: 'pt-AO', name: 'Português (Angola)' },
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Español' },
  { id: 'zh-Hans', name: '简体中文' },
] as const;

export type Locale = typeof LANGUAGES[number]['id'];
const storageKey = 'prontoequipas.locale';
const defaultLocale: Locale = 'pt-AO';
type CatalogueLoader = () => Promise<{ default: Record<string, string> }>;
type CatalogueLoaders = Record<Exclude<Locale, 'en'>, CatalogueLoader> & { en?: CatalogueLoader };
const catalogues: CatalogueLoaders = {
  'pt-AO': () => import('./messages.pt-AO.json'),
  es: () => import('./messages.es.json'),
  'zh-Hans': () => import('./messages.zh-Hans.json'),
};
const moduleCatalogues: readonly CatalogueLoaders[] = [
  {
    'pt-AO': () => import('../../modules/disciplinary/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/disciplinary/i18n/messages.en.json'),
    es: () => import('../../modules/disciplinary/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/disciplinary/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/cessation/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/cessation/i18n/messages.en.json'),
    es: () => import('../../modules/cessation/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/cessation/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/audit/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/audit/i18n/messages.en.json'),
    es: () => import('../../modules/audit/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/audit/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/notifications/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/notifications/i18n/messages.en.json'),
    es: () => import('../../modules/notifications/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/notifications/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/support/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/support/i18n/messages.en.json'),
    es: () => import('../../modules/support/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/support/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/auth/i18n/account/messages.pt-AO.json'),
    en: () => import('../../modules/auth/i18n/account/messages.en.json'),
    es: () => import('../../modules/auth/i18n/account/messages.es.json'),
    'zh-Hans': () => import('../../modules/auth/i18n/account/messages.zh-Hans.json'),
  },
  {
    en: () => import('../../modules/platform-billing/i18n/messages.en.json'),
    'pt-AO': () => import('../../modules/platform-billing/i18n/messages.pt-AO.json'),
    es: () => import('../../modules/platform-billing/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/platform-billing/i18n/messages.zh-Hans.json'),
  },
  {
    en: () => import('../../modules/payments/i18n/messages.en.json'),
    'pt-AO': () => import('../../modules/payments/i18n/messages.pt-AO.json'),
    es: () => import('../../modules/payments/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/payments/i18n/messages.zh-Hans.json'),
  },
  {
    en: () => import('../../modules/legal-rules/i18n/messages.en.json'),
    'pt-AO': () => import('../../modules/legal-rules/i18n/messages.pt-AO.json'),
    es: () => import('../../modules/legal-rules/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/legal-rules/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/payments/i18n/company/messages.pt-AO.json'),
    en: () => import('../../modules/payments/i18n/company/messages.en.json'),
    es: () => import('../../modules/payments/i18n/company/messages.es.json'),
    'zh-Hans': () => import('../../modules/payments/i18n/company/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/payroll/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/payroll/i18n/messages.en.json'),
    es: () => import('../../modules/payroll/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/payroll/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/employees/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/employees/i18n/messages.en.json'),
    es: () => import('../../modules/employees/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/employees/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/salary-structure/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/salary-structure/i18n/messages.en.json'),
    es: () => import('../../modules/salary-structure/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/salary-structure/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/contracts/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/contracts/i18n/messages.en.json'),
    es: () => import('../../modules/contracts/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/contracts/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/organization/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/organization/i18n/messages.en.json'),
    es: () => import('../../modules/organization/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/organization/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/leave/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/leave/i18n/messages.en.json'),
    es: () => import('../../modules/leave/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/leave/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/attendance/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/attendance/i18n/messages.en.json'),
    es: () => import('../../modules/attendance/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/attendance/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/payroll-engine/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/payroll-engine/i18n/messages.en.json'),
    es: () => import('../../modules/payroll-engine/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/payroll-engine/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/tenancy/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/tenancy/i18n/messages.en.json'),
    es: () => import('../../modules/tenancy/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/tenancy/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/identity/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/identity/i18n/messages.en.json'),
    es: () => import('../../modules/identity/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/identity/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/authorization/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/authorization/i18n/messages.en.json'),
    es: () => import('../../modules/authorization/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/authorization/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/platform-operations/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/platform-operations/i18n/messages.en.json'),
    es: () => import('../../modules/platform-operations/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/platform-operations/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/onboarding/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/onboarding/i18n/messages.en.json'),
    es: () => import('../../modules/onboarding/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/onboarding/i18n/messages.zh-Hans.json'),
  },
  {
    en: () => import('../../modules/reports/i18n/company/messages.en.json'),
    'pt-AO': () => import('../../modules/reports/i18n/company/messages.pt-AO.json'),
    es: () => import('../../modules/reports/i18n/company/messages.es.json'),
    'zh-Hans': () => import('../../modules/reports/i18n/company/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/reports/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/reports/i18n/messages.en.json'),
    es: () => import('../../modules/reports/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/reports/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/integrations/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/integrations/i18n/messages.en.json'),
    es: () => import('../../modules/integrations/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/integrations/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/simulations/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/simulations/i18n/messages.en.json'),
    es: () => import('../../modules/simulations/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/simulations/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/documents/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/documents/i18n/messages.en.json'),
    es: () => import('../../modules/documents/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/documents/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/subscriptions/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/subscriptions/i18n/messages.en.json'),
    es: () => import('../../modules/subscriptions/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/subscriptions/i18n/messages.zh-Hans.json'),
  },
  {
    en: () => import('../../modules/payslips/i18n/company/messages.en.json'),
    'pt-AO': () => import('../../modules/payslips/i18n/company/messages.pt-AO.json'),
    es: () => import('../../modules/payslips/i18n/company/messages.es.json'),
    'zh-Hans': () => import('../../modules/payslips/i18n/company/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/payslips/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/payslips/i18n/messages.en.json'),
    es: () => import('../../modules/payslips/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/payslips/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/loans/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/loans/i18n/messages.en.json'),
    es: () => import('../../modules/loans/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/loans/i18n/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/documents/i18n/oversight/messages.pt-AO.json'),
    en: () => import('../../modules/documents/i18n/oversight/messages.en.json'),
    es: () => import('../../modules/documents/i18n/oversight/messages.es.json'),
    'zh-Hans': () => import('../../modules/documents/i18n/oversight/messages.zh-Hans.json'),
  },
  {
    'pt-AO': () => import('../../modules/ai-assistant/i18n/messages.pt-AO.json'),
    en: () => import('../../modules/ai-assistant/i18n/messages.en.json'),
    es: () => import('../../modules/ai-assistant/i18n/messages.es.json'),
    'zh-Hans': () => import('../../modules/ai-assistant/i18n/messages.zh-Hans.json'),
  },
];
const localeParameter = 'language';

function supportedLocale(value: string | null): Locale | undefined {
  return LANGUAGES.find(language => language.id === value)?.id;
}

export function activeLocale(): Locale {
  return supportedLocale(document.documentElement.lang) ?? defaultLocale;
}

export async function initializeLocale(): Promise<void> {
  const url = new URL(window.location.href);
  const requested = supportedLocale(url.searchParams.get(localeParameter));
  let saved: Locale | undefined;
  try {
    if (requested) localStorage.setItem(storageKey, requested);
    saved = supportedLocale(localStorage.getItem(storageKey));
    if (requested) {
      url.searchParams.delete(localeParameter);
      history.replaceState(history.state, '', url);
    }
  } catch {
    // The URL still preserves the explicit selection if storage is unavailable.
  }
  const locale = requested ?? saved ?? defaultLocale;
  registerLocaleData(portuguese, 'pt-AO');
  registerLocaleData(spanish);
  registerLocaleData(chinese, 'zh-Hans');
  const selected = await Promise.all([catalogues, ...moduleCatalogues].flatMap(catalogue => {
    const load = catalogue[locale];
    return load ? [load()] : [];
  }));
  loadTranslations(Object.assign({}, ...selected.map(catalogue => catalogue.default)));
  document.documentElement.lang = locale;
  document.title = $localize`:@@platform-administration:Platform administration` + ' | PRONTOEQUIPAS';
}

export function selectLocale(value: string): void {
  const locale = supportedLocale(value);
  if (!locale || activeLocale() === locale) return;
  const url = new URL(window.location.href);
  url.searchParams.set(localeParameter, locale);
  window.location.assign(url);
}
