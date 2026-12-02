import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize, from, map, catchError } from 'rxjs';
import { apiErrorMessage } from '../../../core/api/api-error';

export function savePayrollFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function payrollFileError(error: unknown) {
  if (error instanceof HttpErrorResponse && error.error instanceof Blob && error.error.size) {
    try {
      const body = JSON.parse(await error.error.text());
      return apiErrorMessage(new HttpErrorResponse({ status: error.status, error: body }));
    } catch { return apiErrorMessage(error); }
  }
  return apiErrorMessage(error);
}

export function payrollFileDownload() {
  const destroyRef = inject(DestroyRef);
  const busy = signal(false);
  const error = signal('');
  const notice = signal('');

  function download(request: Observable<HttpResponse<Blob>>, fallbackName?: string) {
    if (busy()) return;
    busy.set(true);
    error.set('');
    notice.set('');
    request.pipe(
      map(response => ({ response })),
      catchError(failure => from(payrollFileError(failure)).pipe(map(message => ({ message })))),
      takeUntilDestroyed(destroyRef), finalize(() => busy.set(false)),
    ).subscribe(result => {
      if ('message' in result) { error.set(result.message); return; }
      const { body, headers } = result.response;
      const disposition = headers.get('Content-Disposition');
      const filename = /(?:^|;)\s*filename="?([a-zA-Z0-9_-]+\.[a-zA-Z0-9]+)"?(?:;|$)/i.exec(disposition ?? '')?.[1] ?? fallbackName;
      if (!body?.size || !filename) {
        error.set($localize`:@@payroll-export-file-invalid:The API returned an incomplete file response.`);
        return;
      }
      savePayrollFile(body, filename);
      notice.set($localize`:@@payroll-export-file-downloaded:File downloaded.`);
    });
  }

  return { busy, error, notice, download };
}
