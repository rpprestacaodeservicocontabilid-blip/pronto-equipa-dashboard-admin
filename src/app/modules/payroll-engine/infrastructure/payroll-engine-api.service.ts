import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_CONFIG } from '../../../core/api/api-config';
import { companyScope } from '../../../core/api/company-workspace-api';
import { EngineScenario, EngineSimulation } from '../domain/engine.models';
import { MonthlyRubric } from '../../payroll/domain/monthly-rubrics';

export interface MonthlySimulation {
  month: string;
  baseSalary: string;
  regime: 'GENERAL' | 'RETIRED';
  rubrics: MonthlyRubric[];
}

export interface DaytimeOvertimeEstimate {
  hourlyReference: string;
  payableMinutes: number;
  amount: string;
}

@Injectable({ providedIn: 'root' })
export class PayrollEngineApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  simulate(companyId: number, scenario: MonthlySimulation | EngineScenario) {
    return this.http.post<{ data: EngineSimulation }>(
      this.config.apiBaseUrl + '/payroll/engine/simulate', scenario, companyScope(companyId),
    ).pipe(map(response => response.data));
  }

  daytimeOvertime(companyId: number, input: { baseSalary: string; weeklyHours: string; monthlyMinutes: number }) {
    return this.http.post<{ data: DaytimeOvertimeEstimate }>(
      this.config.apiBaseUrl + '/payroll/engine/daytime-overtime', input, companyScope(companyId),
    ).pipe(map(response => response.data));
  }
}
