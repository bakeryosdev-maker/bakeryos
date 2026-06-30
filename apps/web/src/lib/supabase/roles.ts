export type UserRole = 'admin' | 'manager' | 'staff';

const roleHierarchy: Record<UserRole, number> = {
  admin: 100,
  manager: 50,
  staff: 10,
};

export function getRoleWeight(role: UserRole): number {
  return roleHierarchy[role] ?? 0;
}

export function hasMinimumRole(userRole: UserRole | null | undefined, minimumRole: UserRole): boolean {
  if (!userRole) return false;
  return getRoleWeight(userRole) >= getRoleWeight(minimumRole);
}

export function isAdmin(role: UserRole | null | undefined): boolean {
  return role === 'admin';
}

export function isManager(role: UserRole | null | undefined): boolean {
  return role === 'manager' || role === 'admin';
}

export const ROUTE_ROLES: Record<string, UserRole> = {
  '/dashboard': 'staff',
  '/dashboard/admin': 'admin',
  '/dashboard/employees': 'manager',
  '/dashboard/settings': 'admin',
  '/dashboard/analytics': 'manager',
};

export function getRequiredRole(pathname: string): UserRole | null {
  const matched = Object.entries(ROUTE_ROLES).find(([path]) =>
    pathname.startsWith(path),
  );
  return matched ? matched[1] : null;
}
