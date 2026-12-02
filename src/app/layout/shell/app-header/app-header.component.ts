import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { AppearancePickerComponent } from '../../../shared/components/common/appearance-picker/appearance-picker.component';
import { UserDropdownComponent } from '../../header/user-dropdown/user-dropdown.component';
import { NotificationDropdownComponent } from '../../header/notification-dropdown/notification-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { companyRoleLabel } from '../../../modules/tenancy/tenancy-labels';

import { ButtonComponent } from '../../../shared/components/ui/button/button.component';

@Component({
  selector: 'app-header',
  imports: [ButtonComponent,
    CommonModule,
    RouterModule,
    AppearancePickerComponent,
    UserDropdownComponent,
    NotificationDropdownComponent,
  ],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly companyRole = companyRoleLabel;
  protected readonly workspace = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    startWith(null),
    map(() => {
      let context: CompanyWorkspace | undefined;
      for (let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root; route; route = route.firstChild) {
        const next = route.data['access']?.context as CompanyWorkspace | undefined;
        if (next?.company.status === 'ACTIVE') context = next;
      }
      return context;
    }),
  ), { requireSync: true });
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;


  constructor(public sidebarService: SidebarService) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  handleToggle() {
    if (window.innerWidth >= 1280) {
      this.sidebarService.toggleExpanded();
    } else {
      this.sidebarService.toggleMobileOpen();
    }
  }

  toggleApplicationMenu() {
    this.isApplicationMenuOpen = !this.isApplicationMenuOpen;
  }

}
