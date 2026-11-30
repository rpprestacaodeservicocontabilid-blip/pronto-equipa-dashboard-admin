import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { attendanceErrorMessage } from './presentation/attendance-error';
import { CompanyWorkspace, CompanyWorkspaceApi } from '../../core/api/company-workspace-api';
import { ATTENDANCE_SECTIONS, ATTENDANCE_TITLE } from './domain/attendance.sections';

export type AttendanceAccess = { context: CompanyWorkspace } | { error: string };

const resolveCompany: ResolveFn<AttendanceAccess> = route => {
  const id = Number(route.paramMap.get('companyId'));
  if (!Number.isSafeInteger(id) || id < 1) return { error: $localize`:@@attendance-select-a-valid-company:Select a valid company.` };
  return inject(CompanyWorkspaceApi).context(id).pipe(
    map(context => ({ context })), catchError(error => of({ error: attendanceErrorMessage(error) })),
  );
};

const workspace = () => import('./presentation/attendance-workspace.component').then(m => m.AttendanceWorkspaceComponent);

export const ATTENDANCE_ROUTES: Routes = [
  {
    path: '', pathMatch: 'full', title: $localize`:@@attendance-select-a-company:Select a company` + ' | ' + ATTENDANCE_TITLE,
    data: { workspace: { label: ATTENDANCE_TITLE, path: '/attendance' } },
    loadComponent: () => import('../../shared/components/common/company-workspace/company-workspace-picker.component')
      .then(module => module.CompanyWorkspacePickerComponent),
  },
  {
    path: ':companyId', resolve: { access: resolveCompany },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      ...ATTENDANCE_SECTIONS.flatMap(section => {
        const route = { title: section.title + ' | ' + ATTENDANCE_TITLE, data: { section }, loadComponent: workspace };
        return [
          { path: section.path, ...route },
          ...(section.details ? [{ path: section.path + '/:id', ...route }] : []),
        ];
      }),
    ],
  },
];
