import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../core/api/api-config';
import { companyScope } from '../../core/api/company-workspace-api';
import { RentView } from './rent.models';

@Injectable({ providedIn: 'root' })
export class RentApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_CONFIG).apiBaseUrl + '/rent';

  view(company: number, year: number) {
    return this.http.get<{ data: RentView }>(this.baseUrl + '/' + year, companyScope(company))
      .pipe(map(response => response.data));
  }

  save(company: number, year: number, operation: string, body: object) {
    return this.http.put<{ data: { revision: number } }>(this.baseUrl + '/' + year + operation, body, companyScope(company));
  }

  export(company: number, year: number, format: 'pdf' | 'xlsx' | 'json') {
    return this.http.get(this.baseUrl + '/' + year + '/exports/' + format, {
      ...companyScope(company), observe: 'response', responseType: 'blob',
    });
  }
}
