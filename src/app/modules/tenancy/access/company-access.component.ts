import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, Observable, filter, finalize, takeUntil } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspaceApi } from '../../../core/api/company-workspace-api';
import { AuthService } from '../../../core/auth/auth.service';
import { CompanyRole, InvitationResponse, ACCESS_PAGE_SIZE, CompanyAccessApi, Member } from './company-access-api';
import { COMPANY_ACCESS_TITLE, CompanyAccess } from './company-access.routes';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { companyRoleLabel, membershipStatusLabel } from '../tenancy-labels';
import { CompanyIdentificationComponent } from './company-identification.component';

@Component({
  standalone: true,
  imports: [DatePipe, FormsModule, ComponentCardComponent, PageBreadcrumbComponent, CompanyIdentificationComponent],
  templateUrl: './company-access.component.html',
})
export class CompanyAccessComponent {
  private readonly api = inject(CompanyAccessApi);
  private readonly auth = inject(AuthService);
  private readonly workspaceApi = inject(CompanyWorkspaceApi);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly routeData = toSignal(this.route.data, { requireSync: true });
  protected readonly title = COMPANY_ACCESS_TITLE;
  protected readonly errorMessage = apiErrorMessage;
  protected readonly memberStatus = membershipStatusLabel;
  protected readonly busy = signal(false);
  protected readonly access = computed(() => this.routeData()['access'] as CompanyAccess | undefined);
  protected readonly workspace = computed(() => {
    const access = this.access();
    return access && 'context' in access ? access.context : undefined;
  });
  private readonly companyId = computed(() => this.workspace()?.company.id);
  protected readonly canManage = computed(() => this.workspace()?.permissions.includes('company.members.manage') === true);
  private readonly canReadMembers = computed(() => this.workspace()?.permissions.includes('company.members.read') === true);
  protected readonly companies = rxResource({ stream: () => this.workspaceApi.companies() });
  protected readonly active = rxResource({ stream: () => this.api.active() });
  protected readonly inboxPage = signal(1);
  protected readonly inbox = rxResource({
    params: () => this.inboxPage(), stream: ({ params }) => this.api.inbox(params),
  });
  protected readonly roles = rxResource({
    params: () => this.canReadMembers() ? this.companyId() : undefined,
    stream: ({ params }) => this.api.roles(params),
  });
  private readonly memberPageSelection = signal<{ companyId: number; page: number } | null>(null);
  private readonly invitationPageSelection = signal<{ companyId: number; page: number } | null>(null);
  protected readonly memberPage = computed(() => this.pageFor(this.memberPageSelection()));
  protected readonly invitationPage = computed(() => this.pageFor(this.invitationPageSelection()));
  protected readonly members = rxResource({
    params: () => this.canReadMembers() ? { id: this.companyId()!, page: this.memberPage() } : undefined,
    stream: ({ params }) => this.api.members(params.id, params.page),
  });
  protected readonly invitations = rxResource({
    params: () => this.canManage() ? { id: this.companyId()!, page: this.invitationPage() } : undefined,
    stream: ({ params }) => this.api.invitations(params.id, params.page),
  });
  protected readonly selection = signal<number | null>(null);
  protected readonly selectedCompany = computed(() =>
    this.selection() ?? this.companyId() ?? (this.active.hasValue() ? this.active.value() : null));
  protected readonly demoLabel = $localize`:@@tenancy-demo-company:Demo`;
  protected readonly suspendLabel = $localize`:@@tenancy-suspend-member:Suspend`;
  protected readonly activateLabel = $localize`:@@tenancy-activate-member:Activate`;
  private readonly invitationDraft = signal({ companyId: 0, email: '', role: 0 });
  protected readonly email = computed(() => this.invitationDraft().companyId === this.companyId() ? this.invitationDraft().email : '');
  protected readonly role = computed(() => this.invitationDraft().companyId === this.companyId() ? this.invitationDraft().role : 0);
  private readonly feedback = signal<{ message: string; failed: boolean; scope?: number } | null>(null);
  protected readonly message = computed(() => {
    const feedback = this.feedback();
    return feedback?.scope === undefined || feedback.scope === this.companyId() ? feedback : null;
  });
  protected readonly pageSize = ACCESS_PAGE_SIZE;

  protected invitationCompany(id: number) {
    const companies = this.companies.hasValue() ? this.companies.value() : [];
    return companies.find(company => company.id === id)?.name ??
      $localize`:@@tenancy-company-reference:Company #${id}:ID:`;
  }

  protected changeInboxPage(page: number) {
    if (page > 0) this.inboxPage.set(page);
  }

  protected roleName(roleId: number | null | undefined, name?: string | null) {
    const roles = this.roles.hasValue() ? this.roles.value() : [];
    return companyRoleLabel(roleId, name ?? roles.find(role => role.id === roleId)?.name);
  }

  protected status(value: string) {
    switch (value) {
      case 'PENDING': return $localize`:@@tenancy-invite-pending:Pending`;
      case 'ACCEPTED': return $localize`:@@tenancy-invite-accepted:Accepted`;
      case 'DECLINED': return $localize`:@@tenancy-invite-declined:Declined`;
      case 'EXPIRED': return $localize`:@@tenancy-invite-expired:Expired`;
      case 'REVOKED': return $localize`:@@tenancy-invite-revoked:Revoked`;
      default: return value;
    }
  }

  protected openCompany(id: number | null | undefined) {
    if (!id || !this.companies.hasValue() ||
      !this.companies.value().some(company => company.id === id && company.status === 'ACTIVE')) return;
    this.perform(this.api.select(id), companyId => {
      this.active.reload();
      this.selection.set(null);
      void this.router.navigate(['/company-access', companyId]);
    });
  }

  protected decide(id: string, action: InvitationResponse) {
    this.perform(this.api.decide(id, action), () => {
      this.inboxPage.set(1);
      this.inbox.reload();
      this.companies.reload();
    });
  }

  protected draft(email: string, role: number) {
    this.invitationDraft.set({ companyId: this.companyId() ?? 0, email, role });
  }

  protected sendInvitation() {
    const id = this.companyId();
    const email = this.email().trim();
    const role = this.role();
    if (!id || !this.canManage() || !email || !this.roles.hasValue() || !this.roles.value().some(item => item.id === role)) return;
    this.perform(this.api.invite(id, email, role), () => {
      this.draft('', 0);
      this.changeInvitationPage(1);
      this.invitations.reload();
    }, id);
  }

  protected revoke(invitation: string) {
    const id = this.companyId();
    if (id && this.canManage()) this.perform(this.api.revoke(id, invitation), () => this.invitations.reload(), id);
  }

  protected changeRole(member: Member, role: CompanyRole['id']) {
    if (role !== member.roleId && this.roles.hasValue() && this.roles.value().some(item => item.id === role)) {
      this.mutateMember(member, id => this.api.updateMember(id, member.id, { roleId: role }));
    }
  }

  protected suspendOrActivate(member: Member) {
    this.mutateMember(member, id => this.api.updateMember(id, member.id, { status: member.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }));
  }

  protected remove(member: Member) {
    if (!this.canManage() || !window.confirm($localize`:@@tenancy-confirm-remove-member:Remove access for this member?`)) return;
    this.mutateMember(member, id => this.api.removeMember(id, member.id));
  }

  protected changeMemberPage(page: number) {
    const companyId = this.companyId();
    if (companyId && page > 0) this.memberPageSelection.set({ companyId, page });
  }

  protected changeInvitationPage(page: number) {
    const companyId = this.companyId();
    if (companyId && page > 0) this.invitationPageSelection.set({ companyId, page });
  }

  private pageFor(selection: { companyId: number; page: number } | null) {
    return selection && selection.companyId === this.companyId() ? selection.page : 1;
  }

  private mutateMember(member: Member, request: (id: number) => Observable<unknown>) {
    const id = this.companyId();
    if (id && this.canManage()) this.perform(request(id), () => {
      this.members.reload();
      this.companies.reload();
      this.active.reload();
      if (String(member.userId) === this.auth.claims()?.sub) void this.router.navigateByUrl('/company-access');
    }, id);
  }

  private perform<T>(request: Observable<T>, complete: (value: T) => void, scope?: number) {
    if (this.busy()) return;
    this.busy.set(true);
    this.feedback.set(null);
    const current = () => scope === undefined || scope === this.companyId();
    const changed = scope === undefined ? EMPTY : this.route.data.pipe(filter(data => {
      const access = data['access'] as CompanyAccess | undefined;
      return !access || !('context' in access) || access.context.company.id !== scope;
    }));
    request.pipe(takeUntil(changed), takeUntilDestroyed(this.destroyRef), finalize(() => this.busy.set(false))).subscribe({
      next: value => {
        if (!current()) return;
        this.feedback.set({ scope, failed: false, message: $localize`:@@tenancy-access-saved:Changes saved.` });
        complete(value);
      },
      error: error => {
        if (current()) this.feedback.set({ scope, failed: true, message: apiErrorMessage(error) });
        if (scope !== undefined && current() && this.members.hasValue()) this.members.reload();
      },
    });
  }
}
