export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
  ORGANISER: "ORGANISER",
  GUARDIAN: "GUARDIAN",
};

const ROLE_LABELS = {
  [ROLES.ADMIN]: "Administrator",
  [ROLES.USER]: "Użytkownik",
  [ROLES.ORGANISER]: "Organizator",
  [ROLES.GUARDIAN]: "Opiekun",
};

export function getRoleLabel(roleName) {
  return ROLE_LABELS[roleName] ?? roleName;
}
