import { AttendanceResource } from './attendance.models';

interface Section {
  path: string;
  title: string;
  permissions: string[];
  group: string;
  resource?: AttendanceResource;
  details?: boolean;
}

export const ATTENDANCE_TITLE = $localize`:@@attendance-attendance:Attendance`;

export const ATTENDANCE_SECTIONS: Section[] = [
  { path: 'overview', title: $localize`:@@attendance-overview:Overview`, group: ATTENDANCE_TITLE, permissions: ['days.read', 'reports.read', 'occurrences.read', 'justifications.read', 'corrections.read', 'periods.read', 'punches.read'] },
  { path: 'records', title: $localize`:@@attendance-time-records:Time records`, group: ATTENDANCE_TITLE, permissions: ['punches.read', 'punches.create'], resource: 'punches', details: true },
  { path: 'daily', title: $localize`:@@attendance-daily-attendance:Daily attendance`, group: ATTENDANCE_TITLE, permissions: ['days.read', 'days.calculate'], resource: 'days', details: true },
  { path: 'absences', title: $localize`:@@attendance-absences:Absences`, group: ATTENDANCE_TITLE, permissions: ['absences.read'], details: true },
  { path: 'absence-occurrences', title: $localize`:@@attendance-absence-occurrences:Detected absences`, group: ATTENDANCE_TITLE, permissions: ['occurrences.read'], resource: 'occurrences', details: true },
  { path: 'deviations', title: $localize`:@@attendance-late-arrivals-and-early-departures:Late arrivals and early departures`, group: ATTENDANCE_TITLE, permissions: ['occurrences.read'], resource: 'occurrences', details: true },
  { path: 'justifications', title: $localize`:@@attendance-justifications:Justifications`, group: ATTENDANCE_TITLE, permissions: ['justifications.read', 'justifications.create'], resource: 'justifications', details: true },
  { path: 'corrections', title: $localize`:@@attendance-corrections:Corrections`, group: ATTENDANCE_TITLE, permissions: ['corrections.read', 'corrections.create'], resource: 'corrections', details: true },
  { path: 'map', title: $localize`:@@attendance-attendance-map:Attendance map`, group: ATTENDANCE_TITLE, permissions: ['days.read'], resource: 'days' },
  { path: 'imports', title: $localize`:@@attendance-imports:Imports`, group: $localize`:@@attendance-operations:Operations`, permissions: ['imports.create'] },
  { path: 'periods', title: $localize`:@@attendance-period-close:Period close`, group: $localize`:@@attendance-operations:Operations`, permissions: ['periods.read', 'periods.manage'], resource: 'periods', details: true },
  { path: 'reports', title: $localize`:@@attendance-reports:Reports`, group: $localize`:@@attendance-operations:Operations`, permissions: ['reports.read', 'days.read', 'occurrences.read', 'justifications.read', 'corrections.read', 'periods.read'], resource: 'days' },
  { path: 'settings', title: $localize`:@@attendance-policy-settings:Policy settings`, group: $localize`:@@attendance-administration:Administration`, permissions: ['policy.manage'] },
  { path: 'history', title: $localize`:@@attendance-audit-history:Audit history`, group: $localize`:@@attendance-administration:Administration`, permissions: ['audit:records:read-tenant'] },
];

export function can(permissions: string[], permission: string) {
  return permissions.includes(permission.startsWith('audit:') ? permission : 'attendance.' + permission);
}
