export const BACKOFFICE_ROLES = ['super_admin', 'admin', 'nda_reviewer'];

/**
 * `nda_officer` is the persisted backend role for the NDA reviewer persona, so
 * it normalises to `nda_reviewer` for portal clearance checks.
 */
export function normalizeBackOfficeRole(role) {
  return role === 'nda_officer' ? 'nda_reviewer' : role;
}

export function isBackOfficeRole(role) {
  return BACKOFFICE_ROLES.includes(normalizeBackOfficeRole(role));
}

export const BACKOFFICE_ACCESS_DENIED_MESSAGE =
  'Access Denied: This console is restricted to PharmExcel Global back-office staff. Use PharmExcel Web for Student, Instructor, Institution, or Personal accounts.';
