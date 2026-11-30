import { Routes } from '@angular/router';
import { TENANCY_SECTIONS, TENANCY_TITLE } from './tenancy.navigation';

export const TENANCY_ROUTES: Routes = [
  ...TENANCY_SECTIONS.map(({ path, title, status }) => ({
    path,
    pathMatch: 'full' as const,
    title: title + ' · ' + TENANCY_TITLE + ' | PRONTOEQUIPAS',
    data: { title, status },
    loadComponent: path === 'overview'
      ? () => import('./tenancy-overview.component').then(m => m.TenancyOverviewComponent)
      : () => import('./companies.component').then(m => m.CompaniesComponent),
  })),
  {
    path: 'profile/:id',
    title: $localize`:@@tenancy-company-profile:Company profile` + ' · ' + TENANCY_TITLE + ' | PRONTOEQUIPAS',
    loadComponent: () => import('./company-profile.component').then(m => m.CompanyProfileComponent),
  },
];
