import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { apiErrorMessage } from '../../../core/api/api-error';
import { CompanyWorkspace, companyScope } from '../../../core/api/company-workspace-api';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export function companyChatHistory(history: readonly ChatMessage[], question: ChatMessage) {
  const tail = [question];
  let length = question.text.length;
  for (let index = history.length - 2; index >= 0 && tail.length + 2 <= 30; index -= 2) {
    const user = history[index], assistant = history[index + 1];
    if (assistant.text.length > 8_000 || length + user.text.length + assistant.text.length > 50_000) break;
    tail.unshift(user, assistant);
    length += user.text.length + assistant.text.length;
  }
  return tail.map(({ role, text }) => ({ role, parts: [{ type: 'text', text }] }));
}

@Component({
  selector: 'app-company-chat', standalone: true, imports: [FormsModule],
  template: `
    <section class="rounded-xl border border-gray-200 bg-white p-5 text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100 space-y-4">
      <h2 class="text-lg font-semibold">Assistente da empresa</h2>
      <p class="text-sm text-gray-600 dark:text-gray-400">Faça perguntas sobre procedimentos. Use descrições sem nomes, dados de identificação ou credenciais.</p>
      @if (messages().length) {
        <ol class="space-y-3" aria-live="polite">
          @for (message of messages(); track $index) {
            <li class="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
              <p class="font-semibold">{{ message.role === 'user' ? 'A sua pergunta' : 'Assistente' }}</p>
              <p class="whitespace-pre-wrap break-words">{{ message.text }}</p>
            </li>
          }
        </ol>
      }
      @if (error()) { <p role="alert" class="feedback">{{ error() }}</p> }
      @if (busy()) { <p role="status">A aguardar resposta…</p> }
      <form class="space-y-3" (ngSubmit)="send()">
        <label class="field">Pergunta
          <textarea class="control" name="question" rows="4" maxlength="8000" required [disabled]="busy()" [(ngModel)]="draft"></textarea>
        </label>
        <div class="flex flex-wrap gap-2">
          <button class="action action-primary" [disabled]="busy() || !draft.trim()">Enviar pergunta</button>
          <button class="action" type="button" [disabled]="busy() || (!draft && !messages().length)" (click)="clear()">Limpar conversa</button>
        </div>
      </form>
    </section>
  `,
})
export class CompanyChatComponent {
  @Input({ required: true }) context!: CompanyWorkspace;

  private readonly http = inject(HttpClient);
  private readonly url = inject(API_CONFIG).apiBaseUrl + '/ai-assistant/chat';
  private readonly destroy = inject(DestroyRef);
  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected draft = '';

  protected send() {
    const text = this.draft.trim();
    if (this.busy() || !text || text.length > 8000) return;
    const question: ChatMessage = { role: 'user', text };
    const messages = companyChatHistory(this.messages(), question);
    this.busy.set(true);
    this.error.set('');
    this.http.post<{ data: { answer: string; requestId: string } }>(this.url, { messages }, companyScope(this.context.company.id))
      .pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)))
      .subscribe({
        next: response => {
          this.messages.update(previous => [...previous, question, { role: 'assistant', text: response.data.answer }]);
          this.draft = '';
        },
        error: error => this.error.set(apiErrorMessage(error)),
      });
  }

  protected clear() {
    this.messages.set([]);
    this.error.set('');
    this.draft = '';
  }
}
