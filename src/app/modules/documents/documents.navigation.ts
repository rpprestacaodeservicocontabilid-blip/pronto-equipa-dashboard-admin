const grant = (key: string) => key === 'employees.identifications.read' ? key : 'documents:' + key;
export const canDocument = (grants: readonly string[], ...keys: string[]) => keys.every(key => grants.includes(grant(key)));
const library = ['read', 'read-sensitive'];
export interface Section { path: string; title: string; group: string; permissions: readonly string[]; view: string; filters?: Record<string, string> }
export const sections: readonly Section[] = [
  { path: 'library', title: $localize`:@@documents-document-library:Document library`, group: $localize`:@@documents-library:Library`, permissions: library, view: 'library' },
  { path: 'employee-files', title: $localize`:@@documents-employee-categories:Employee categories`, group: $localize`:@@documents-library:Library`, permissions: library, view: 'library', filters: { scope: 'EMPLOYEE' } },
  { path: 'company-files', title: $localize`:@@documents-company-categories:Company categories`, group: $localize`:@@documents-library:Library`, permissions: library, view: 'library', filters: { scope: 'COMPANY' } },
  { path: 'expiring', title: $localize`:@@documents-expiring-documents:Expiring documents`, group: $localize`:@@documents-validity:Validity`, permissions: library, view: 'library', filters: { validity: 'EXPIRING' } },
  { path: 'expired', title: $localize`:@@documents-expired-documents:Expired documents`, group: $localize`:@@documents-validity:Validity`, permissions: library, view: 'library', filters: { validity: 'EXPIRED' } },
  { path: 'identifications', title: $localize`:@@documents-identification-validity:Identification validity`, group: $localize`:@@documents-validity:Validity`, permissions: ['employees.identifications.read'], view: 'identifications' },
  { path: 'archived', title: $localize`:@@documents-archived-documents:Archived documents`, group: $localize`:@@documents-retention:Retention`, permissions: library, view: 'library', filters: { status: 'ARCHIVED' } },
  { path: 'pending-review', title: $localize`:@@documents-pending-validation:Pending validation`, group: $localize`:@@documents-review:Review`, permissions: library, view: 'library', filters: { status: 'PENDING_VALIDATION' } },
  { path: 'reviews', title: $localize`:@@documents-validation-decisions:Validation decisions`, group: $localize`:@@documents-review:Review`, permissions: library, view: 'reviews' },
  { path: 'quarantine', title: $localize`:@@documents-quarantined-documents:Quarantined documents`, group: $localize`:@@documents-review:Review`, permissions: library, view: 'library', filters: { status: 'QUARANTINED' } },
  { path: 'upload', title: $localize`:@@documents-upload-files:Upload files`, group: $localize`:@@documents-uploads:Uploads`, permissions: ['upload'], view: 'upload' },
  { path: 'uploads', title: $localize`:@@documents-upload-history:Upload history`, group: $localize`:@@documents-uploads:Uploads`, permissions: ['upload', 'read-sensitive'], view: 'uploads' },
  { path: 'batches', title: $localize`:@@documents-import-batches:Import batches`, group: $localize`:@@documents-uploads:Uploads`, permissions: ['upload-bulk', 'read-sensitive'], view: 'batches' },
  { path: 'holds', title: $localize`:@@documents-legal-holds:Legal holds`, group: $localize`:@@documents-retention:Retention`, permissions: ['legal-holds:create', 'read-sensitive'], view: 'holds' },
  { path: 'deletions', title: $localize`:@@documents-deletion-requests:Deletion requests`, group: $localize`:@@documents-retention:Retention`, permissions: ['deletion:approve', 'read-sensitive'], view: 'deletions' },
  { path: 'categories', title: $localize`:@@documents-document-categories:Document categories`, group: $localize`:@@documents-administration:Administration`, permissions: ['read'], view: 'categories' },
  { path: 'storage', title: $localize`:@@documents-storage-and-quota:Storage and quota`, group: $localize`:@@documents-administration:Administration`, permissions: ['storage:read'], view: 'storage' },
  { path: 'audit', title: $localize`:@@documents-access-and-download-audit:Access and download audit`, group: $localize`:@@documents-administration:Administration`, permissions: ['audit:read'], view: 'audit' },
  { path: 'policies', title: $localize`:@@documents-document-policies:Document policies`, group: $localize`:@@documents-administration:Administration`, permissions: ['policies:manage'], view: 'policies' },
];
