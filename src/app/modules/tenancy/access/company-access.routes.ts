import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace, CompanyWorkspaceApi } from '../../../core/api/company-workspace-api';

export const COMPANY_ACCESS_TITLE = $localize`:@@tenancy-company-access:Company access`;
export type CompanyAccess = { context: CompanyWorkspace } | { error: string };

const resolveCompany: ResolveFn<CompanyAccess> = route => {
  const value = route.paramMap.get('companyId') ?? '';
  const id = Number(value);
  if (!/^\d+$/.test(value) || id < 1 || id > 2147483647) {
    return { error: $localize`:@@tenancy-invalid-company:Select a valid company.` };
  }
  return inject(CompanyWorkspaceApi).context(id).pipe(
    map(context => ({ context })),
    catchError(error => of({ error: apiErrorMessage(error) })),
  );
};

const loadComponent = () => import('./company-access.component').then(module => module.CompanyAccessComponent);
export const COMPANY_ACCESS_ROUTES: Routes = [
  { path: '', pathMatch: 'full', title: COMPANY_ACCESS_TITLE, loadComponent },
  { path: ':companyId', title: COMPANY_ACCESS_TITLE, resolve: { access: resolveCompany }, runGuardsAndResolvers: 'always', loadComponent },
];
