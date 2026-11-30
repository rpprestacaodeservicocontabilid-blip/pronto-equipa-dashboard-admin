export const IDENTITY_TITLE = $localize`:@@identity-title:Identity`;

export const IDENTITY_SECTIONS = [
  { path: 'users', title: $localize`:@@identity-user-directory:User directory`, disabled: false },
  { path: 'disabled', title: $localize`:@@identity-disabled-accounts:Administratively disabled`, disabled: true },
] as const;
