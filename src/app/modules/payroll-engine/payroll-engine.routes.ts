import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { engineErrorMessage } from './presentation/engine-error';
import { CompanyWorkspace, CompanyWorkspaceApi } from '../../core/api/company-workspace-api';
import { ENGINE_SECTIONS, ENGINE_TITLE } from './domain/engine-access';

export type EngineAccess = { context: CompanyWorkspace } | { error: string };

const companyAccess: ResolveFn<EngineAccess> = route => {
  const id = Number(route.paramMap.get('companyId'));
  if (!Number.isSafeInteger(id) || id < 1) return { error: $localize`:@@payroll-engine-select-a-valid-company:Select a valid company.` };
  return inject(CompanyWorkspaceApi).context(id).pipe(
    map(context => context.company.status === 'ACTIVE' ? { context } : { error: $localize`:@@payroll-engine-select-an-active-company:Select an active company.` }),
    catchError(error => of({ error: engineErrorMessage(error) })),
  );
};

const workspace = () => import('./presentation/engine-workspace.component').then(module => module.EngineWorkspaceComponent);

export const PAYROLL_ENGINE_ROUTES: Routes = [
  {
    path: '', pathMatch: 'full', title: $localize`:@@payroll-engine-select-a-company:Select a company` + ' | ' + ENGINE_TITLE,
    data: { workspace: { label: ENGINE_TITLE, path: '/payroll-engine' } },
    loadComponent: () => import('../../shared/components/common/company-workspace/company-workspace-picker.component')
      .then(module => module.CompanyWorkspacePickerComponent),
  },
  {
    path: ':companyId', resolve: { access: companyAccess },
    children: [
      { path: '', pathMatch: 'full', title: ENGINE_TITLE, loadComponent: workspace },
      ...ENGINE_SECTIONS.map(section => ({
        path: section.id, title: section.title + ' | ' + ENGINE_TITLE, loadComponent: workspace, data: { section },
      })),
    ],
  },
];
