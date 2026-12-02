export const companyFields = [
  ['address', 'Morada'], ['email', 'E-mail'], ['phone', 'Telefone'], ['provinceCode', 'Código da província'],
  ['municipalityCode', 'Código do município'], ['employmentCenterCode', 'Código do centro de emprego'],
] as const;

export const centerFields = [
  ['name', 'Nome'], ...companyFields.filter(([key]) => key !== 'employmentCenterCode'),
  ['activityCode', 'Código de actividade'], ['instrument', 'Instrumento'], ['postalCode', 'Código postal'],
] as const;

export const workerFields = [
  ['nif', 'NIF', 'text'], ['niss', 'NISS', 'text'], ['birthDate', 'Nascimento', 'date'],
  ['admissionDate', 'Admissão', 'date'], ['address', 'Morada', 'text'], ['nationalityCode', 'Código da nacionalidade', 'text'],
  ['provinceCode', 'Código da província', 'text'], ['municipalityCode', 'Código do município', 'text'],
  ['genderCode', 'Código do género', 'text'], ['maritalStatusCode', 'Código do estado civil', 'text'],
  ['educationCode', 'Código da escolaridade', 'text'], ['categoryCode', 'Código da categoria', 'text'],
  ['employmentStatusCode', 'Código da situação profissional', 'text'], ['functionCode', 'Código da função', 'text'],
  ['contractSalary', 'Salário contratual (Kz)', 'text'], ['contractSalaryEvidence', 'Fundamento do salário contratual', 'text'],
  ['totalRemuneration', 'Remuneração total (Kz)', 'text'],
] as const;

export const documentFields = [
  ['code', 'Código do documento', 'text'], ['number', 'Número do documento', 'text'],
  ['issuedOn', 'Emissão', 'date'], ['expiresOn', 'Validade', 'date'], ['visaNumber', 'Número do visto', 'text'],
] as const;

export const documentKinds = [
  ['BI', 'Bilhete de identidade'], ['PASSPORT', 'Passaporte'], ['RESIDENCE_PERMIT', 'Título de residência'], ['OTHER', 'Outro'],
] as const;

export const attachmentKinds = [['IDENTITY', 'Identificação'], ['WORK_VISA', 'Visto de trabalho'], ['OTHER', 'Outro']] as const;

type Fields<T extends readonly (readonly [string, string, ...string[]])[]> = Partial<Record<T[number][0], string>>;
type CompanyFields = Fields<typeof companyFields>;
export type RentCenter = Fields<typeof centerFields> & { id: string; organizationId?: string };
export type RentDocument = Fields<typeof documentFields> & { kind?: string };
export type RentAttachment = { documentId: string; kind: string; name?: string | null };
export type RentWorker = Fields<typeof workerFields> & {
  id: string; name: string; employeeNumber: string; archived: boolean; referenceDate: string; historicalSalary?: string;
  terminationDate?: string; angolanNationality?: boolean; centerId?: string; totalConfirmed?: boolean;
  document?: RentDocument; attachments: RentAttachment[];
};

export interface RentView {
  revision: number;
  fingerprint: string;
  status: 'PREPARATION' | 'READY' | 'DELIVERY_DECLARED';
  review?: { by: number; at: string };
  delivery?: { date: string; reference: string; by: number; at: string };
  pending: { scope: 'COMPANY' | 'WORKER' | 'CENTER'; id?: string; field: string; message: string }[];
  snapshot: {
    year: number;
    period: { start: string; end: string };
    company: CompanyFields & { name: string; nif?: string; niss?: string };
    centers: RentCenter[];
    workers: RentWorker[];
    attachments: RentAttachment[];
  };
}

export function rentFields<T extends string>(fields: readonly (readonly [T, ...string[]])[], values: Partial<Record<T, string>>) {
  return Object.fromEntries(fields.flatMap(([key]) => {
    const value = values[key]?.trim();
    return value ? [[key, value]] : [];
  }));
}
