export const AUTHORIZATION_SECTIONS = [
  { path: 'overview', title: $localize`:@@authorization-access-overview:Access overview` },
  { path: 'platform-roles', title: $localize`:@@authorization-platform-roles:Platform roles` },
  { path: 'company-roles', title: $localize`:@@authorization-company-roles:Company roles` },
  { path: 'permissions', title: $localize`:@@authorization-permission-catalogue:Permission catalogue` },
  { path: 'user-access', title: $localize`:@@authorization-user-access:User access` },
  { path: 'simulator', title: $localize`:@@authorization-permission-simulator:Permission simulator` },
] as const;
