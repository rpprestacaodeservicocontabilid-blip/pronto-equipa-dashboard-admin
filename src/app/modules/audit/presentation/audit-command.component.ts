import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ComponentCardComponent } from '../../../shared/components/common/component-card/component-card.component';
import { AuditCommand } from '../domain/audit-commands';
import { auditLabel } from '../domain/audit.models';

type InputValue = string | number | boolean | null;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

@Component({
  selector: 'app-audit-command',
  standalone: true,
  imports: [FormsModule, ComponentCardComponent],
  templateUrl: './audit-command.component.html',
  styleUrl: './audit.css',
})
export class AuditCommandComponent implements OnInit {
  protected readonly localized = {
    "audit-choose-an-option": $localize`:@@audit-choose-an-option:Choose an option`,
    "audit-any": $localize`:@@audit-any:Any`,
    "audit-submitting": $localize`:@@audit-submitting:Submitting…`,
  };

  @Input({ required: true }) command!: AuditCommand;
  @Input() recordId = '';
  @Input() busy = false;
  @Output() submitted = new EventEmitter<Record<string, unknown>>();
  @Output() closed = new EventEmitter<void>();
  protected values: Record<string, InputValue> = {};
  protected readonly error = signal('');
  protected readonly label = auditLabel;

  ngOnInit() {
    this.values = Object.fromEntries(this.command.fields.map(field => [field.name,
      field.name === 'recordIds' && uuid.test(this.recordId) ? this.recordId : field.initial ?? (field.kind === 'check' ? false : null),
    ]));
  }

  protected submit() {
    if (this.busy) return;
    this.error.set('');
    const result: Record<string, unknown> = {};
    for (const field of this.command.fields) {
      const raw = this.values[field.name];
      const value = typeof raw === 'string' ? raw.trim() : raw;
      if (field.required && (value === '' || value == null)) {
        this.error.set($localize`:@@audit-required-field:Enter a value for ${field.label}:FIELD:.`);
        return;
      }
      if (value === '' || value == null) continue;
      if (field.kind === 'ids') {
        const items = [...new Set(String(value).split(/[\s,]+/).filter(Boolean).map(item => item.toLowerCase()))];
        if (!items.length || items.length > 1000 || items.some(item => !uuid.test(item))) {
          this.error.set($localize`:@@audit-enter-up-to-1-000-valid-audit-record-ids:Enter up to 1,000 valid audit record IDs.`);
          return;
        }
        result[field.name] = items;
      } else if (field.kind === 'number') {
        if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > (field.max ?? 1000)) {
          this.error.set($localize`:@@audit-whole-number:Enter a valid whole number for ${field.label}:FIELD:.`);
          return;
        }
        result[field.name] = value;
      } else if (field.kind === 'reason' && String(value).length < 3) {
        this.error.set($localize`:@@audit-minimum-length:Enter at least three characters for ${field.label}:FIELD:.`);
        return;
      } else {
        result[field.name] = value;
      }
    }
    if (result['investigationId'] && !uuid.test(String(result['investigationId']))) {
      this.error.set($localize`:@@audit-enter-a-valid-investigation-id:Enter a valid investigation ID.`);
      return;
    }
    if (this.command.path === 'admin/legal-holds' &&
      (Boolean(result['resourceType']) !== Boolean(result['resourceId']) ||
        (!result['wholeScope'] && !result['recordIds'] && !result['resourceId']))) {
      this.error.set($localize`:@@audit-choose-the-entire-scope-enter-record-ids-or-provide-both-the-resource-type-and-id:Choose the entire scope, enter record IDs, or provide both the resource type and ID.`);
      return;
    }
    this.submitted.emit(result);
  }
}
