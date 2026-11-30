import { DecimalPipe, KeyValuePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, LOCALE_ID, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../../core/api/api-error';
import { ComponentCardComponent } from '../../shared/components/common/component-card/component-card.component';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { DocumentsApi, Oversight } from './documents-api.service';

@Component({
  standalone: true, imports: [FormsModule, DecimalPipe, KeyValuePipe, RouterLink, ComponentCardComponent, PageBreadcrumbComponent],
  styleUrl: './documents.css',
  template: `
    <app-page-breadcrumb i18n-pageTitle="@@document-oversight-title" pageTitle="Document oversight" />
    <div class="space-y-5">
      <app-component-card i18n-title="@@document-oversight-company-indicators" title="Company document indicators">
        <form class="flex flex-wrap items-end gap-3" #scope="ngForm" (ngSubmit)="scope.valid && load()">
          <label class="doc-label"><ng-container i18n="@@document-oversight-company-id">Company ID</ng-container><input class="doc-input" name="company" type="number" required min="1" max="2147483647" [(ngModel)]="company"></label>
          <button type="submit" class="doc-primary" [disabled]="scope.invalid || busy()" i18n="@@document-oversight-view-indicators">View indicators</button>
          <a routerLink="/documents" class="doc-link self-center" i18n="@@document-oversight-open-workspace">Open company document workspace</a>
        </form>
      </app-component-card>
      @if (busy()) { <p class="doc-muted" role="status" i18n="@@document-oversight-loading">Loading indicators…</p> }
      @if (error()) { <p class="doc-error" role="alert">{{ error() }}</p> }
      @if (result(); as summary) {
        <app-component-card [title]="summary.company.name">
          <dl class="grid gap-4 sm:grid-cols-3">
            @for (row of summary.byStatus | keyvalue; track row.key) {
              <div><dt class="doc-label">{{ statusLabel(row.key) }}</dt><dd class="doc-muted">{{ row.value | number }}</dd></div>
            } @empty { <p class="doc-muted" i18n="@@document-oversight-no-records">No document records.</p> }
          </dl>
          @if (summary.storage; as storage) {
            <dl class="mt-5 grid gap-4 border-t border-gray-200 pt-4 sm:grid-cols-3 dark:border-gray-800">
              <div><dt class="doc-label" i18n="@@document-oversight-storage-used">Used storage</dt><dd class="doc-muted">{{ bytes.format(storage.usedBytes) }}</dd></div>
              <div><dt class="doc-label" i18n="@@document-oversight-storage-reserved">Reserved storage</dt><dd class="doc-muted">{{ bytes.format(storage.reservedBytes) }}</dd></div>
              <div><dt class="doc-label" i18n="@@document-oversight-storage-quota">Storage quota</dt><dd class="doc-muted">{{ bytes.format(storage.quotaBytes) }}</dd></div>
            </dl>
          }
        </app-component-card>
      }
    </div>
  `,
})
export class DocumentOversightComponent {
  private readonly api = inject(DocumentsApi);
  protected readonly bytes = new Intl.NumberFormat(inject(LOCALE_ID), {
    style: 'unit', unit: 'byte', unitDisplay: 'long',
  });
  protected company: number | null = null;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly result = signal<Oversight | null>(null);

  protected statusLabel(status: string): string {
    switch (status) {
      case 'ACTIVE': return $localize`:@@document-oversight-status-active:Active`;
      case 'PENDING_UPLOAD': return $localize`:@@document-oversight-status-pending-upload:Pending upload`;
      case 'UPLOAD_FAILED': return $localize`:@@document-oversight-status-upload-failed:Upload failed`;
      case 'SCANNING': return $localize`:@@document-oversight-status-scanning:Scanning`;
      case 'PENDING_VALIDATION': return $localize`:@@document-oversight-status-pending-validation:Pending validation`;
      case 'QUARANTINED': return $localize`:@@document-oversight-status-quarantined:Quarantined`;
      case 'REJECTED': return $localize`:@@document-oversight-status-rejected:Rejected`;
      case 'EXPIRED': return $localize`:@@document-oversight-status-expired:Expired`;
      case 'ARCHIVED': return $localize`:@@document-oversight-status-archived:Archived`;
      case 'PENDING_DELETION': return $localize`:@@document-oversight-status-pending-deletion:Pending deletion`;
      case 'DELETED': return $localize`:@@document-oversight-status-deleted:Deleted`;
      default: return $localize`:@@document-oversight-status-unknown:Unknown status (${status}:STATUS:)`;
    }
  }

  protected async load() {
    if (!this.company || !Number.isInteger(this.company) || this.company < 1 || this.company > 2147483647 || this.busy()) return;
    this.busy.set(true); this.error.set(''); this.result.set(null);
    try { this.result.set(await firstValueFrom(this.api.oversight(this.company))); }
    catch (error) { this.error.set(this.loadError(error)); }
    finally { this.busy.set(false); }
  }

  private loadError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
        case 403:
        case 429: return apiErrorMessage(error);
        case 400: return $localize`:@@document-oversight-company-id-invalid:Enter a valid company identifier.`;
        case 401: return $localize`:@@document-oversight-sign-in-required:Sign in again to view the indicators.`;
        case 404: return $localize`:@@document-oversight-company-not-found:The requested company could not be found.`;
      }
    }
    return $localize`:@@document-oversight-load-failed:Could not load document indicators. Try again.`;
  }
}
