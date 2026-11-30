import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { leaveErrorMessage } from './application/leave-error';
import { CompanyWorkspace, CompanyWorkspaceApi } from '../../core/api/company-workspace-api';

export type LeaveAccess = { context: CompanyWorkspace } | { error: string };

const resolveCompany: ResolveFn<LeaveAccess> = route => {
  const id = Number(route.paramMap.get('companyId'));
  if (!Number.isSafeInteger(id) || id < 1) return { error: $localize`:@@leave-select-a-valid-company:Select a valid company.` };
  return inject(CompanyWorkspaceApi).context(id).pipe(map(context => ({ context })),
    catchError(error => of({ error: leaveErrorMessage(error) })));
};

const workspace = () => import('./presentation/leave-workspace.component').then(module => module.LeaveWorkspaceComponent);

export const LEAVE_ROUTES: Routes = [
  {
    path: '', pathMatch: 'full', title: $localize`:@@leave-select-company:Select company` + ' | ' + $localize`:@@leave-leave:Leave`,
    data: { workspace: { label: $localize`:@@leave-leave:Leave`, path: '/leave' } },
    loadComponent: () => import('../../shared/components/common/company-workspace/company-workspace-picker.component')
      .then(module => module.CompanyWorkspacePickerComponent),
  },
  { path: ':companyId', pathMatch: 'full', title: $localize`:@@leave-leave:Leave` + ' | PRONTOEQUIPAS', resolve: { access: resolveCompany }, loadComponent: workspace },
  { path: ':companyId/:section', title: $localize`:@@leave-leave-management:Leave management` + ' | PRONTOEQUIPAS', resolve: { access: resolveCompany }, loadComponent: workspace },
  { path: ':companyId/:section/:id', title: $localize`:@@leave-leave-details:Leave details` + ' | PRONTOEQUIPAS', resolve: { access: resolveCompany }, loadComponent: workspace },
];
