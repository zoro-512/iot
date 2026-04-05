export const PERMISSIONS = {
  VIEW_DASHBOARD: ['admin', 'operator', 'viewer'],
  CONTROL_RELAY: ['admin', 'operator'],
  VIEW_HISTORY: ['admin', 'operator', 'viewer'],
  MANAGE_USERS: ['admin'] // Admin Panel
};

/**
 * Check if a role has the required permission
 */
export const checkPermission = (role, permissionArea) => {
  if (!role) return false;
  const allowedRoles = PERMISSIONS[permissionArea];
  return allowedRoles ? allowedRoles.includes(role) : false;
};
