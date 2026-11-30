import { Routes } from '@angular/router';
import { IDENTITY_SECTIONS } from './identity.navigation';

const workspace = () => import('./identity-admin.component').then(module => module.IdentityAdminComponent);
export const IDENTITY_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'users' },
  ...IDENTITY_SECTIONS.map(({ path, title, disabled }) => ({
    path, title: title + ' | PRONTOEQUIPAS', data: { title, disabled }, loadComponent: workspace,
  })),
];
