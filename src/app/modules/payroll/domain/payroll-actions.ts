import { PayrollRun, RunAction, RunStatus } from './payroll.models';

export interface PayrollAction {
  id: RunAction;
  label: string;
  permission: string;
  statuses: RunStatus[];
  confirmation?: string;
  reasonMin?: number;
}
export const PAYROLL_ACTIONS: PayrollAction[] = [
  { id: 'validate', label: $localize`:@@payroll-action-queue-validation:Queue pre-validation`, permission: 'payroll:runs:validate', statuses: ['DRAFT', 'VALIDATION_FAILED'] },
  { id: 'process', label: $localize`:@@payroll-action-start-processing:Start processing`, permission: 'payroll:runs:process', statuses: ['VALIDATING'] },
  { id: 'retry-failed', label: $localize`:@@payroll-action-retry-failed:Retry failed calculations`, permission: 'payroll:runs:retry', statuses: ['PARTIALLY_PROCESSED', 'FAILED'] },
  { id: 'submit', label: $localize`:@@payroll-action-submit-approval:Submit for approval`, permission: 'payroll:approvals:submit', statuses: ['READY_FOR_REVIEW'] },
  { id: 'approve', label: $localize`:@@payroll-action-approve-run:Approve run`, permission: 'payroll:approvals:approve', statuses: ['READY_FOR_REVIEW', 'SUBMITTED'],
    confirmation: $localize`:@@payroll-confirm-approve:Confirm this payroll run has been reviewed and is ready for approval.` },
  { id: 'reject', label: $localize`:@@payroll-action-reject-run:Reject run`, permission: 'payroll:approvals:reject', statuses: ['SUBMITTED'],
    confirmation: $localize`:@@payroll-confirm-reject:Give a reason for rejecting this run.`, reasonMin: 1 },
  { id: 'close', label: $localize`:@@payroll-action-close-run:Close payroll run`, permission: 'payroll:closing:execute', statuses: ['APPROVED'],
    confirmation: $localize`:@@payroll-confirm-close:Closing locks the payroll results. Any correction will require a new run.` },
  { id: 'payment-instructions', label: $localize`:@@payroll-action-prepare-payments:Prepare payment instructions`, permission: 'payroll:payments:prepare', statuses: ['CLOSED'],
    confirmation: $localize`:@@payroll-confirm-payments:Prepare instructions for the payments module. The instructions will be listed here when available.` },
  { id: 'annul', label: $localize`:@@payroll-action-annul:Annul closing`, permission: 'payroll:closing:execute', statuses: ['CLOSED'], reasonMin: 1,
    confirmation: $localize`:@@payroll-confirm-annul:Reconcile payments and annul later supplements first. The closing record will be kept.` },
  { id: 'cancel', label: $localize`:@@payroll-action-cancel-run:Cancel run`, permission: 'payroll:runs:cancel',
    statuses: ['DRAFT', 'VALIDATING', 'VALIDATION_FAILED', 'READY_FOR_REVIEW', 'PARTIALLY_PROCESSED', 'FAILED', 'REJECTED'],
    confirmation: $localize`:@@payroll-confirm-cancel:Confirm you want to cancel this execution.` },
];

const FINANCIAL = new Set<RunAction>(['submit', 'approve', 'reject', 'close', 'annul', 'payment-instructions']);
export function availablePayrollActions(
  run: PayrollRun, grants: string[], actor: string | undefined, waitingForValidation: boolean,
) {
  return PAYROLL_ACTIONS.filter(action =>
    action.statuses.includes(run.status) && grants.includes(action.permission) &&
    !(FINANCIAL.has(action.id) && run.runType === 'SIMULATION') &&
    !((action.id === 'approve' || action.id === 'reject') && actor === String(run.createdBy)) &&
    !(action.id === 'process' && waitingForValidation));
}
