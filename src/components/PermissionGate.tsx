import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import type { ViewKey, ActionKey } from '@/firebase/permissions';

interface PermissionGateProps {
  view: ViewKey;
  action: ActionKey;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Componente que renderiza children solo si el usuario tiene permiso
 * 
 * Uso:
 * <PermissionGate view="inventory" action="delete">
 *   <DeleteButton />
 * </PermissionGate>
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  view,
  action,
  children,
  fallback = null,
}) => {
  const { hasPermission } = usePermissions();

  if (!hasPermission(view, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface RoleBasedProps {
  roles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Componente que renderiza children solo para ciertos roles
 */
export const RoleBased: React.FC<RoleBasedProps> = ({
  roles,
  children,
  fallback = null,
}) => {
  const { role } = usePermissions();

  if (!role || !roles.includes(role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default PermissionGate;
