export const recurringAllowanceLabels = {
  MEAL: $localize`:@@salary-structure-allowance-meal:Meals`,
  TRANSPORT: $localize`:@@salary-structure-allowance-transport:Transport`,
  VACATION: $localize`:@@salary-structure-allowance-vacation:Vacation allowance`,
  CHRISTMAS: $localize`:@@salary-structure-allowance-christmas:Christmas allowance`,
  BONUS: $localize`:@@salary-structure-allowance-bonus:Bonus`,
  COMMISSION: $localize`:@@salary-structure-allowance-commission:Commission`,
  CASH_SHORTAGE: $localize`:@@salary-structure-allowance-cash-shortage:Cash shortage allowance`,
  HOUSING: $localize`:@@salary-structure-allowance-housing:Housing allowance`,
  ATTIRE: $localize`:@@salary-structure-allowance-attire:Attire allowance`,
  REPRESENTATION: $localize`:@@salary-structure-allowance-representation:Representation allowance`,
  OTHER_SUBJECT: $localize`:@@salary-structure-allowance-other-subject:Other taxable allowance`,
} as const;

export type RecurringAllowanceCode = keyof typeof recurringAllowanceLabels;
export interface RecurringAllowanceInput { code: RecurringAllowanceCode; amount: string; active: boolean }
export interface RecurringAllowance extends RecurringAllowanceInput { id: string; version: number }
