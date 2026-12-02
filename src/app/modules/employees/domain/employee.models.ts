export const employeeStatuses = { ACTIVE: $localize`:@@employees-active:Active`, SUSPENDED: $localize`:@@employees-suspended:Suspended`, ON_LEAVE: $localize`:@@employees-on-leave:On leave`, TERMINATED: $localize`:@@employees-terminated:Terminated` } as const;
export type EmployeeStatus = keyof typeof employeeStatuses;
export const statusOptions = Object.keys(employeeStatuses) as EmployeeStatus[];

export interface EmployeeProfessional {
  departmentId: number | null;
  jobTitle: string | null;
  jobCategory: string | null;
  organizationDepartmentId?: string | null;
  jobFunctionId?: string | null;
  costCenterId?: string | null;
}
export interface EmployeePersonal {
  dateOfBirth: string | null;
  nationality: string | null;
  email: string | null;
  phone: string | null;
  normalAbsenceDayMinutes?: number | null;
}
export interface EmployeeRegistration extends EmployeeProfessional, EmployeePersonal {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  admissionDate: string;
}
export interface Employee extends Omit<EmployeeRegistration, keyof EmployeePersonal> {
  id: string;
  companyId: number;
  status: EmployeeStatus;
  terminationDate?: string | null;
  archivedAt?: string | null;
}
export interface EmployeeFilter {
  page: number;
  limit: number;
  status?: EmployeeStatus;
  search?: string;
  admittedFrom?: string;
  admittedTo?: string;
  departmentId?: number;
  sort?: 'name' | 'admission-desc';
  archive?: 'active' | 'archived' | 'all';
}
export interface BankAccount {
  bankName: string;
  accountName: string;
  accountNumber: string;
  iban: string | null;
  currency: string;
}
export interface DependentInput { fullName: string; relationship: string; dateOfBirth: string | null; fiscalDependent: boolean }
export interface Dependent extends DependentInput { id: string }
export interface EmployeeHistory {
  professional: (EmployeeProfessional & { id: number; effectiveFrom: string; effectiveTo: string | null; reason: string | null; baseSalary?: string | null })[];
  status: { id: number; effectiveAt: string; fromStatus: EmployeeStatus | null; toStatus: EmployeeStatus; reason: string | null }[];
}
export interface EmployeePending {
  field: 'dateOfBirth' | 'identification' | 'nif' | 'socialSecurityNumber' | 'admissionDate' |
    'department' | 'jobFunction' | 'contract' | 'baseSalary' | 'iban';
  affects: 'REGISTRATION' | 'PROCESSING' | 'PAYMENT';
  blocking: boolean;
}
export interface ImportResult {
  total: number;
  succeeded: number;
  failed: number;
  results: { index: number; employeeNumber: string; success: boolean; employeeId?: string; error?: string }[];
}
