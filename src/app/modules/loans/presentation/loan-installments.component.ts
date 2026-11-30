import { Component, Input } from '@angular/core';
import { label, money, today } from '../domain/loans-format';
import { Installment } from '../domain/loans.models';

@Component({
  selector: 'app-loan-installments',
  standalone: true,
  imports: [],
  template: `
    <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
      <table class="w-full min-w-[38rem] text-start text-sm text-gray-700 dark:text-gray-300">
        <thead class="table-heading"><tr>
          <th scope="col"><ng-container i18n="@@loans-no">No.</ng-container></th><th scope="col"><ng-container i18n="@@loans-due-date">Due date</ng-container></th><th scope="col"><ng-container i18n="@@loans-principal-due">Principal due</ng-container></th><th scope="col"><ng-container i18n="@@loans-interest-due">Interest due</ng-container></th>
          @if (showPaid) { <th scope="col"><ng-container i18n="@@loans-confirmed-paid">Confirmed paid</ng-container></th> }<th scope="col"><ng-container i18n="@@loans-status">Status</ng-container></th>
        </tr></thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          @for (item of installments; track item.id) {
            <tr><td class="table-cell">{{ item.installmentNumber }}</td><td class="table-cell whitespace-nowrap">{{ item.dueDate }}</td>
              <td class="table-cell">{{ money(item.principalDue, currency) }}</td><td class="table-cell">{{ money(item.interestDue, currency) }}</td>
              @if (showPaid) { <td class="table-cell">{{ money(item.paid?.total, currency) }}</td> }
              <td class="table-cell">
                {{ label(item.status) }}
                @if (showPaid && item.dueDate < today && (item.status === 'PENDING' || item.status === 'PARTIALLY_PAID')) {
                  <span class="block text-error-700 dark:text-error-400"><ng-container i18n="@@loans-overdue">Overdue</ng-container></span>
                }
              </td>
            </tr>
          } @empty { <tr><td class="table-cell" [attr.colspan]="showPaid ? 6 : 5"><ng-container i18n="@@loans-no-installments">No installments.</ng-container></td></tr> }
        </tbody>
      </table>
    </div>
  `,
})
export class LoanInstallmentsComponent {
  @Input({ required: true }) installments!: Installment[];
  @Input() currency = 'AOA';
  @Input() showPaid = false;
  protected readonly label = label;
  protected readonly money = money;
  protected readonly today = today();
}
