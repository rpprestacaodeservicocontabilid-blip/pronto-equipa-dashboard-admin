import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { map, of } from 'rxjs';
import { CompanyWorkspace } from '../../../core/api/company-workspace-api';
import { payrollQuery } from '../../payroll/presentation/payroll-ui';
import { EmployeesApi } from '../infrastructure/employees-api.service';

@Component({
  selector: 'app-employee-lookup', standalone: true, imports: [FormsModule],
  template: `
    @if (canSearch()) {
      <label class="field"><ng-container i18n="@@employees-lookup-name">Find by employee name or number</ng-container>
        <input class="control" type="search" maxlength="100" [disabled]="disabled()" [ngModel]="query()" (ngModelChange)="query.set($event)" [ngModelOptions]="standalone" />
      </label>
      @if (query().trim().length >= 2) {
        @let options = matches();
        @if (!options) { <p role="status" i18n="@@employees-lookup-loading">Searching employees…</p> }
        @else if ('error' in options) { <p class="feedback" role="alert">{{ options.error }}</p> }
        @else if (options.data.length) {
          <ul class="mt-1 max-h-40 space-y-1 overflow-auto">
            @for (row of options.data; track row.id) {
              <li><button type="button" class="action" [disabled]="disabled()" (click)="choose(row.id, row.firstName + ' ' + row.lastName)">
                {{ row.firstName }} {{ row.lastName }} · {{ row.employeeNumber }}
              </button></li>
            }
          </ul>
        } @else { <p class="text-sm" i18n="@@employees-lookup-empty">No employees match the search.</p> }
      }
    }
    <label class="field mt-2"><ng-container i18n="@@employees-lookup-id">Employee ID</ng-container>
      <input class="control" maxlength="36" [disabled]="disabled()" [ngModel]="employeeId()" (ngModelChange)="employeeId.set($event.trim()); chosen.set('')" [ngModelOptions]="standalone" />
    </label>
    @if (chosen() && employeeId()) { <p class="mt-1 text-sm" role="status">{{ chosen() }}</p> }
  `,
})
export class EmployeeLookupComponent {
  readonly context = input.required<CompanyWorkspace>();
  readonly disabled = input(false);
  readonly includeArchived = input(false);
  readonly employeeId = model.required<string>();
  private readonly api = inject(EmployeesApi);
  protected readonly standalone = { standalone: true };
  protected readonly chosen = signal('');
  protected readonly query = signal('');
  protected readonly canSearch = computed(() => this.context().permissions.includes('employees.read'));
  protected readonly matches = payrollQuery(computed(() => ({ company: this.context().company.id, search: this.query().trim(),
    allowed: this.canSearch(), includeArchived: this.includeArchived(),
  })), ({ company, search, allowed, includeArchived }) => allowed && search.length >= 2
    ? this.api.list(company, { search, page: 1, limit: 20, archive: includeArchived ? 'all' : 'active' }).pipe(map(value => value.data))
    : of([]));

  protected choose(id: string, name: string) { this.employeeId.set(id); this.chosen.set(name); this.query.set(''); }
}
