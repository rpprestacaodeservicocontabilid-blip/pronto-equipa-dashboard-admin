import { CaseAction, CaseStatus, DocumentKind } from '../infrastructure/disciplinary-api';

export interface Choice { value: string; label: string }
export interface Field { key: string; label: string; kind: 'text' | 'date' | 'time' | 'area' | 'select' | 'check'; min?: number; max?: number; choices?: Choice[] }
const text = (key: string, label: string, min: number, max: number, kind: 'text' | 'area' = 'area'): Field => ({ key, label, kind, min, max });
const date = (key: string, label: string): Field => ({ key, label, kind: 'date' });
const check = (key: string, label: string): Field => ({ key, label, kind: 'check' });
const select = (key: string, label: string, choices: Choice[]): Field => ({ key, label, kind: 'select', choices });

export const methods: Choice[] = [
  { value: 'RECEIPT', label: $localize`:@@disciplinary-receipt:Receipt` },
  { value: 'WITNESSES', label: $localize`:@@disciplinary-witnesses:Witnesses` },
  { value: 'REGISTERED_MAIL', label: $localize`:@@disciplinary-mail:Registered mail` },
  { value: 'CORPORATE_EMAIL', label: $localize`:@@disciplinary-email:Corporate email` },
];
export const outcomes: Choice[] = [
  { value: 'ABSENT', label: $localize`:@@disciplinary-absent:Absent` },
  { value: 'ADJOURNED', label: $localize`:@@disciplinary-adjourned:Adjourned` },
];
const evidence = $localize`:@@disciplinary-evidence:Evidence`;
const deliveryMethod = select('method', $localize`:@@disciplinary-method:Delivery method`, methods);
const vacation = check('vacationConfirmed', $localize`:@@disciplinary-confirm-vacation:I confirmed that the worker is not on approved annual leave on this date.`);
export const appointment = [date('deliveryOn', $localize`:@@disciplinary-delivery-date:Delivery date`),
  date('interviewOn', $localize`:@@disciplinary-interview-date:Scheduled interview date`),
  { key: 'interviewTime', label: $localize`:@@disciplinary-interview-time:Interview time`, kind: 'time' } as Field,
  text('location', $localize`:@@disciplinary-location:Interview location`, 1, 200, 'text'), deliveryMethod];
const preparation = [date('factsOn', $localize`:@@disciplinary-facts-date:Date of the facts`),
  date('knownOn', $localize`:@@disciplinary-known-date:Date the facts became known`),
  text('facts', $localize`:@@disciplinary-facts:Facts`, 10, 10000), text('qualification', $localize`:@@disciplinary-qualification:Qualification`, 3, 4000),
  { key: 'holidays', label: $localize`:@@disciplinary-holidays:Holidays reviewed (YYYY-MM-DD, one per line)`, kind: 'area', max: 4500 } as Field,
  check('calendarConfirmed', $localize`:@@disciplinary-confirm-calendar:I reviewed the procedural calendar.`), vacation];
export const actionFields: Record<CaseAction, Field[]> = {
  open: [date('openedOn', $localize`:@@disciplinary-opened-date:Opening date`), ...preparation],
  edit: preparation,
  deliver: [...appointment, vacation],
  'interview-notes': [date('occurredOn', $localize`:@@disciplinary-occurrence-date:Occurrence date`), select('outcome', $localize`:@@disciplinary-outcome:Outcome`, outcomes),
    text('notes', $localize`:@@disciplinary-notes:Notes`, 3, 4000)],
  interview: [date('heldOn', $localize`:@@disciplinary-held-date:Interview date`), text('defense', $localize`:@@disciplinary-defense:Defence`, 10, 10000),
    text('evidence', evidence, 10, 10000), text('participants', $localize`:@@disciplinary-participants:Participants`, 3, 4000),
    check('minutesWritten', $localize`:@@disciplinary-minutes-written:The minutes were written.`), check('minutesSigned', $localize`:@@disciplinary-minutes-signed:The minutes were signed.`)],
  decision: [date('decidedOn', $localize`:@@disciplinary-decision-date:Decision date`), text('provenFacts', $localize`:@@disciplinary-proven:Proven facts`, 3, 10000),
    text('reasoning', $localize`:@@disciplinary-reasoning:Reasoning`, 3, 10000), text('outcome', $localize`:@@disciplinary-outcome:Outcome`, 3, 5000),
    text('responsible', $localize`:@@disciplinary-responsible:Decision maker`, 3, 200, 'text')],
  communication: [date('communicatedOn', $localize`:@@disciplinary-communication-date:Communication date`), deliveryMethod, text('evidence', evidence, 3, 5000),
    select('unionStatus', $localize`:@@disciplinary-union-review:Trade union communication`, [
      { value: 'NOT_APPLICABLE', label: $localize`:@@disciplinary-union-na:Not applicable` }, { value: 'SENT', label: $localize`:@@disciplinary-union-sent:Copy sent` },
    ])],
  archive: [text('reason', $localize`:@@disciplinary-archive-reason:Reason for archiving`, 10, 5000)],
};
export const unionReason = text('unionReason', $localize`:@@disciplinary-union-reason:Reason a copy was unnecessary`, 3, 3000);
export const unionSent = [date('unionSentOn', $localize`:@@disciplinary-union-date:Date the union copy was sent`),
  text('unionEvidence', $localize`:@@disciplinary-union-evidence:Proof of delivery to the union`, 3, 5000)];

export const statusLabels: Record<CaseStatus, string> = {
  PREPARATION: $localize`:@@disciplinary-preparation:Preparation`, SUMMONS_DELIVERED: $localize`:@@disciplinary-delivered:Summons delivered`,
  INTERVIEW_RECORDED: $localize`:@@disciplinary-interview-recorded:Interview recorded`, DECISION_RECORDED: $localize`:@@disciplinary-decision-recorded:Decision recorded`,
  COMMUNICATION_COMPLETED: $localize`:@@disciplinary-communicated:Communication completed`, ARCHIVED: $localize`:@@disciplinary-archived:Archived`,
};
export const actionLabels: Record<CaseAction, string> = {
  open: $localize`:@@disciplinary-open:Open a proceeding`, edit: $localize`:@@disciplinary-edit:Edit preparation`,
  deliver: $localize`:@@disciplinary-deliver:Record summons delivery`, 'interview-notes': $localize`:@@disciplinary-add-note:Record absence or adjournment`,
  interview: $localize`:@@disciplinary-interview:Record interview`, decision: $localize`:@@disciplinary-decision:Record decision`,
  communication: $localize`:@@disciplinary-communicate:Record communication`, archive: $localize`:@@disciplinary-archive:Archive without a decision`,
};
export const documentLabels: Record<DocumentKind, string> = {
  NOTICE: $localize`:@@disciplinary-notice:Notice`, SUMMONS: $localize`:@@disciplinary-summons:Summons`,
  MINUTES: $localize`:@@disciplinary-minutes:Minutes`, DECISION: $localize`:@@disciplinary-document-decision:Decision`,
};
