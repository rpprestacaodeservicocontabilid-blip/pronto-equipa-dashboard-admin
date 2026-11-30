import { Routes } from '@angular/router';
import { ONBOARDING_SECTIONS } from './domain/onboarding.navigation';

export const ONBOARDING_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  ...ONBOARDING_SECTIONS.map(section => ({
    path: section.path,
    title: section.title + ' · ' + $localize`:@@onboarding-module-name:Onboarding` + ' | PRONTOEQUIPAS',
    data: { section },
    loadComponent: () => import('./presentation/onboarding-page.component').then(m => m.OnboardingPageComponent),
  })),
  {
    path: 'applications/:id', title: $localize`:@@onboarding-application-details:Application details` + ' · ' + $localize`:@@onboarding-module-name:Onboarding` + ' | PRONTOEQUIPAS',
    loadComponent: () => import('./presentation/application-details.component').then(m => m.ApplicationDetailsComponent),
  },
];
