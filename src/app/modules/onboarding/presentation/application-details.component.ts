import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { label, requirementLabel, Resource, Workspace } from '../domain/onboarding.models';
import { OnboardingApi } from '../infrastructure/onboarding-api.service';

const TABS = [
  { id: 'summary', label: $localize`:@@onboarding-tab-summary:Summary` }, { id: 'company', label: $localize`:@@onboarding-tab-company:Company and contacts` },
  { id: 'documents', label: $localize`:@@onboarding-tab-documents:Documents` }, { id: 'subscription', label: $localize`:@@onboarding-tab-subscription:Plan and subscription` },
  { id: 'configuration', label: $localize`:@@onboarding-tab-setup:Setup` }, { id: 'provisioning', label: $localize`:@@onboarding-tab-provisioning:Provisioning` },
  { id: 'invitations', label: $localize`:@@onboarding-tab-invitations:Invitations` }, { id: 'imports', label: $localize`:@@onboarding-tab-imports:Imports` },
  { id: 'history', label: $localize`:@@onboarding-tab-history:History` },
] as const;

const actionCopy: Record<string, { title: string; success: string }> = {
  'Approve application': { title: $localize`:@@onboarding-action-approve:Approve application`, success: $localize`:@@onboarding-success-approved:Application approved.` },
  'Request information': { title: $localize`:@@onboarding-action-request-information:Request information`, success: $localize`:@@onboarding-success-information-requested:Additional information requested.` },
  'Reject application': { title: $localize`:@@onboarding-action-reject:Reject application`, success: $localize`:@@onboarding-success-rejected:Application rejected.` },
  'Update assignment': { title: $localize`:@@onboarding-action-update-assignment:Update assignment`, success: $localize`:@@onboarding-success-assignment-updated:Assignment updated.` },
  'Save internal note': { title: $localize`:@@onboarding-action-save-note:Save internal note`, success: $localize`:@@onboarding-success-note-saved:Internal note saved.` },
  'Send in-app reminder': { title: $localize`:@@onboarding-action-send-reminder:Send in-app reminder`, success: $localize`:@@onboarding-success-reminder-queued:Today’s in-app reminder is queued for delivery.` },
  'Cancel application': { title: $localize`:@@onboarding-action-cancel-application:Cancel application`, success: $localize`:@@onboarding-success-cancelled:Application cancelled.` },
  'Verify company data': { title: $localize`:@@onboarding-action-verify-company:Verify company data`, success: $localize`:@@onboarding-success-company-verified:Company data review recorded.` },
  'Flag company data': { title: $localize`:@@onboarding-action-flag-company:Flag company data`, success: $localize`:@@onboarding-success-company-flagged:Company data flagged for correction.` },
  'Validate document': { title: $localize`:@@onboarding-action-validate-document:Validate document`, success: $localize`:@@onboarding-success-document-validated:Document validated.` },
  'Reject document': { title: $localize`:@@onboarding-action-reject-document:Reject document`, success: $localize`:@@onboarding-success-document-rejected:Document rejected.` },
  'Retry provisioning': { title: $localize`:@@onboarding-action-retry-provisioning:Retry provisioning`, success: $localize`:@@onboarding-success-retry-recorded:Provisioning attempt recorded.` },
  'Activate company': { title: $localize`:@@onboarding-action-activate-company:Activate company`, success: $localize`:@@onboarding-success-activation-recorded:Activation attempt recorded.` },
  'Revoke invitation': { title: $localize`:@@onboarding-action-revoke-invitation:Revoke invitation`, success: $localize`:@@onboarding-success-invitation-revoked:Invitation revoked.` },
};

interface Action {
  title: string;
  path: string;
  success: string;
  approved?: boolean;
  assignee?: boolean;
  version?: number;
}

@Component({
  selector: 'app-onboarding-application',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe, PageBreadcrumbComponent, ComponentCardComponent],
  templateUrl: './application-details.component.html',
  styleUrl: './onboarding.css',
})
export class ApplicationDetailsComponent {
  private readonly api = inject(OnboardingApi);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });
  private id = '';
  private request = 0;
  protected readonly workspace = signal<Workspace | null>(null);
  protected readonly busy = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly actionError = signal('');
  protected readonly notice = signal('');
  protected readonly action = signal<Action | null>(null);
  protected readonly inviteCode = signal<{ token: string; expiresAt: number } | null>(null);
  protected readonly documentLink = signal<{ url: string; fileName: string } | null>(null);
  protected readonly tabs = TABS;
  protected readonly savingLabel = $localize`:@@onboarding-saving:Saving…`;
  protected readonly generateInvitationLabel = $localize`:@@onboarding-generate-invitation:Generate invitation`;
  protected readonly completeLabel = $localize`:@@onboarding-complete:Complete`;
  protected readonly pendingLabel = $localize`:@@onboarding-pending:Pending`;
  protected readonly unassignedLabel = $localize`:@@onboarding-unassigned:Unassigned`;
  protected readonly pendingCreationLabel = $localize`:@@onboarding-pending-creation:Pending creation`;
  protected readonly pendingSelectionLabel = $localize`:@@onboarding-pending-selection:Pending selection`;
  protected readonly draftApplicationLabel = $localize`:@@onboarding-draft-application:Draft application`;
  protected readonly matchingApplicationLabel = $localize`:@@onboarding-matching-application:Matching application`;
  protected readonly documentLabel = $localize`:@@onboarding-document:Document`;
  protected readonly noteLabel = $localize`:@@onboarding-note:Note`;
  protected readonly reasonLabel = $localize`:@@onboarding-reason:Reason`;
  protected readonly systemLabel = $localize`:@@onboarding-system:System`;
  protected readonly tab = computed(() => TABS.find(item => item.id === this.query().get('tab'))?.id ?? 'summary');
  protected readonly documents = computed(() => this.workspace()?.resources.filter(row => row.kind === 'DOCUMENT') ?? []);
  protected readonly invitations = computed(() => this.workspace()?.resources.filter(row => row.kind === 'INVITATION') ?? []);
  protected readonly imports = computed(() => this.workspace()?.resources.filter(row => row.kind === 'IMPORT') ?? []);
  protected readonly timeline = computed(() => this.workspace()?.events.filter(row =>
    row.type.startsWith('onboarding.provisioning.') || ['onboarding.application.completed', 'onboarding.payment.required'].includes(row.type)) ?? []);
  protected readonly label = label;
  protected readonly requirementLabel = requirementLabel;
  protected reason = '';
  protected assignee: number | null = null;
  protected email = '';

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.id = params.get('id') ?? '';
      this.workspace.set(null);
      this.closeAction();
      this.notice.set('');
      this.inviteCode.set(null);
      this.documentLink.set(null);
      void this.refresh();
    });
  }

  protected async refresh() {
    const request = ++this.request;
    this.error.set('');
    this.busy.set(true);
    try {
      const data = await firstValueFrom(this.api.workspace(this.id));
      if (request === this.request) {
        if (!this.workspace()) this.email = data.company?.email ?? '';
        this.workspace.set(data);
      }
    } catch (error) { if (request === this.request) this.error.set(apiErrorMessage(error)); }
    finally { if (request === this.request) this.busy.set(false); }
  }

  protected differentReviewer(workspace: Workspace) {
    return String(workspace.application.ownerId) !== String(this.auth.claims()?.sub);
  }

  protected accountNumber(value: number) {
    return $localize`:@@onboarding-account-number:Account #${value}:ACCOUNT:`;
  }

  protected companyNumber(value: number) {
    return $localize`:@@onboarding-company-number:Company #${value}:COMPANY:`;
  }

  protected registeredCompanyNumber(value: number) {
    return $localize`:@@onboarding-registered-company-number:Registered company #${value}:COMPANY:`;
  }

  protected stages(workspace: Workspace) {
    return [
      { title: $localize`:@@onboarding-stage-company-profile:Company profile`, complete: !!workspace.company },
      { title: $localize`:@@onboarding-stage-terms-confirmed:Terms confirmed`, complete: !!workspace.termsAcceptedAt },
      { title: $localize`:@@onboarding-stage-documents-validated:Documents validated`, complete: this.documents().filter(row => row.status === 'VALIDATED').length >= workspace.requiredDocuments },
      { title: $localize`:@@onboarding-stage-plan-selected:Plan selected`, complete: !!workspace.plan },
      { title: $localize`:@@onboarding-stage-payroll-configured:Payroll configured`, complete: !!workspace.payroll },
      { title: $localize`:@@onboarding-stage-review-approved:Review approved`, complete: !!workspace.approvedBy },
      { title: $localize`:@@onboarding-stage-company-activated:Company activated`, complete: workspace.application.status === 'COMPLETED' },
    ];
  }

  protected startAction(action: Action) {
    this.reason = '';
    this.assignee = this.workspace()?.application.assigneeId ?? null;
    this.notice.set('');
    this.actionError.set('');
    const copy = actionCopy[action.title];
    this.action.set(copy ? { ...action, title: copy.title, success: copy.success } : action);
  }

  protected closeAction() {
    this.action.set(null);
    this.actionError.set('');
  }

  protected async confirm(action: Action) {
    if (this.saving() || !this.reason.trim()) return;
    const id = this.id;
    this.saving.set(true);
    this.actionError.set('');
    const body = {
      reason: this.reason.trim(),
      ...(action.approved !== undefined ? { approved: action.approved } : {}),
      ...(action.assignee ? { assigneeId: this.assignee } : {}),
      ...(action.version !== undefined ? { version: action.version } : {}),
    };
    try {
      const result = await firstValueFrom(this.api.action(id, action.path, body));
      if (id !== this.id) return;
      this.closeAction();
      if (action.path.endsWith('/revoke')) this.inviteCode.set(null);
      const status = action.path === 'activate' || action.path === 'retry' ? result.status : undefined;
      this.notice.set(status === 'AWAITING_PAYMENT' ? $localize`:@@onboarding-success-awaiting-payment:Setup is ready. Activation awaits payment confirmation.`
        : status === 'COMPLETED' ? $localize`:@@onboarding-success-company-activated:Company environment activated.` : action.success);
      await this.refresh();
    } catch (error) { if (id === this.id) this.actionError.set(apiErrorMessage(error)); }
    finally { this.saving.set(false); }
  }

  protected async createInvitation() {
    if (this.saving()) return;
    const id = this.id;
    this.saving.set(true);
    this.actionError.set('');
    this.notice.set('');
    try {
      const data = await firstValueFrom(this.api.invite(id, this.email.trim()));
      if (id !== this.id) return;
      this.inviteCode.set({ token: data.token, expiresAt: Date.now() + 1000 * data.expiresInSeconds });
      await this.refresh();
    } catch (error) { if (id === this.id) this.actionError.set(apiErrorMessage(error)); }
    finally { this.saving.set(false); }
  }

  protected async copyCode(token: string) {
    try {
      await navigator.clipboard.writeText(token);
      this.notice.set($localize`:@@onboarding-success-invitation-code-copied:Invitation code copied.`);
    } catch { this.actionError.set($localize`:@@onboarding-copy-invitation-code-manually:Select and copy the invitation code from the field.`); }
  }

  protected async prepareDownload(row: Resource) {
    if (this.saving()) return;
    const id = this.id;
    this.saving.set(true);
    this.actionError.set('');
    this.documentLink.set(null);
    try {
      const result = await firstValueFrom(this.api.documentUrl(id, row.id));
      if (id !== this.id) return;
      const url = new URL(result.url, window.location.origin);
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error($localize`:@@onboarding-invalid-document-link:The document link is invalid.`);
      this.documentLink.set({ url: url.href, fileName: row.fileName ?? $localize`:@@onboarding-verified-document:Verified document` });
    } catch (error) { if (id === this.id) this.actionError.set(apiErrorMessage(error)); }
    finally { this.saving.set(false); }
  }
}
