export const reasons = [
  { value: 'OBJECTIVE_CAUSE', label: $localize`:@@cessation-objective:Objective cause` },
  { value: 'INSOLVENCY_OR_EXTINCTION', label: $localize`:@@cessation-insolvency:Insolvency or dissolution` },
  { value: 'UNLAWFUL_OR_RECOGNIZED_INDIRECT_DISMISSAL', label: $localize`:@@cessation-unlawful:Unlawful or recognized indirect dismissal` },
  { value: 'SPECIFIC_NON_REINSTATEMENT', label: $localize`:@@cessation-non-reinstatement:Confirmed specific non-reinstatement` },
  { value: 'WRITTEN_AGREEMENT', label: $localize`:@@cessation-agreement:Written mutual agreement` },
  { value: 'WORKER_RESIGNATION', label: $localize`:@@cessation-resignation:Employee resignation without just cause` },
  { value: 'CONFIRMED_END_OF_TERM', label: $localize`:@@cessation-term:Confirmed end of fixed term` },
  { value: 'CONFIRMED_DISCIPLINARY_DISMISSAL', label: $localize`:@@cessation-disciplinary:Confirmed disciplinary dismissal` },
];

export const grossChecks = [
  { key: 'procedure', label: $localize`:@@cessation-check-procedure:I confirmed the procedure and reason.` },
  { key: 'seniority', label: $localize`:@@cessation-check-seniority:I confirmed seniority and the historical salary base.` },
  { key: 'effectiveService', label: $localize`:@@cessation-check-service:I confirmed effective service.` },
  { key: 'vacation', label: $localize`:@@cessation-check-vacation:I reviewed leave balances.` },
  { key: 'paymentsReconciled', label: $localize`:@@cessation-check-payments:I reconciled amounts already paid.` },
  { key: 'notice', label: $localize`:@@cessation-check-notice:I reviewed notice.` },
  { key: 'documents', label: $localize`:@@cessation-check-documents:I reviewed the supporting documents.` },
];

export const fiscalChecks = [
  { key: 'period', label: $localize`:@@cessation-check-period:I confirmed the tax and contribution month.` },
  { key: 'nature', label: $localize`:@@cessation-check-nature:I classified the payments under ordinary Group A taxation.` },
  { key: 'completePriorHistory', label: $localize`:@@cessation-check-history:I reviewed the complete monthly payroll history.` },
  { key: 'noDuplicateCredits', label: $localize`:@@cessation-check-duplicates:I verified that no credits are duplicated.` },
];

export const fiscalExclusions = [
  { key: 'personalExemption', label: $localize`:@@cessation-exclude-exemption:Personal tax exemption applies` },
  { key: 'specialTaxDecision', label: $localize`:@@cessation-exclude-special:A special tax ruling applies` },
  { key: 'garnishment', label: $localize`:@@cessation-exclude-garnishment:Garnishment applies` },
  { key: 'previouslyDeclaredWages', label: $localize`:@@cessation-exclude-wages:The wages were already declared` },
  { key: 'splitCompetences', label: $localize`:@@cessation-exclude-split:Amounts span separate reporting months` },
];

export const grossAmounts = [
  { key: 'unpaidGrossWages', label: $localize`:@@cessation-unpaid-wages:Unpaid gross wages` },
  { key: 'otherCredits', label: $localize`:@@cessation-other-credits:Other credits` },
  { key: 'noticeToWorker', label: $localize`:@@cessation-notice-pay:Notice payable to the worker` },
  { key: 'employerCredit', label: $localize`:@@cessation-employer-credit:Employer credit, shown separately` },
] as const;
