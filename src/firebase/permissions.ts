/**
 * Sistema de Roles y Permisos
 * Define los roles de usuario y sus permisos asociados
 */

export type UserRole = 'ADMIN' | 'VENTAS' | 'TÉCNICO';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type ViewKey = 
  | 'dashboard'
  | 'inventory'
  | 'clients'
  | 'quotes'
  | 'maintenance'
  | 'serviceOrders'
  | 'reports';

export type ActionKey =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'export'
  | 'view_prices'
  | 'view_reports'
  | 'complete_order'
  | 'return_tools';

/**
 * Matriz de permisos por rol
 * Estructura: { rol: { vista: [acciones] } }
 */
export const ROLE_PERMISSIONS: Record<UserRole, Record<ViewKey, ActionKey[]>> = {
  ADMIN: {
    dashboard: ['read'],
    inventory: ['create', 'read', 'update', 'delete', 'view_prices'],
    clients: ['create', 'read', 'update', 'delete'],
    quotes: ['create', 'read', 'update', 'delete', 'export'],
    maintenance: ['read', 'update'],
    serviceOrders: ['create', 'read', 'update', 'delete', 'complete_order', 'return_tools'],
    reports: ['read', 'view_reports', 'export'],
  },
  VENTAS: {
    dashboard: ['read'],
    inventory: ['read', 'view_prices'],
    clients: ['create', 'read', 'update'],
    quotes: ['create', 'read', 'update', 'export'],
    maintenance: [],
    serviceOrders: [],
    reports: [],
  },
  TÉCNICO: {
    dashboard: [],
    inventory: [],
    clients: [],
    quotes: [],
    maintenance: [],
    serviceOrders: ['read', 'update', 'complete_order', 'return_tools'],
    reports: [],
  },
};

/**
 * Vistas accesibles por rol
 */
export const ROLE_ACCESSIBLE_VIEWS: Record<UserRole, ViewKey[]> = {
  ADMIN: ['dashboard', 'inventory', 'clients', 'quotes', 'maintenance', 'serviceOrders', 'reports'],
  VENTAS: ['dashboard', 'inventory', 'clients', 'quotes'],
  TÉCNICO: ['serviceOrders'],
};

/**
 * Verifica si un rol puede realizar una acción en una vista
 */
export const hasPermission = (role: UserRole, view: ViewKey, action: ActionKey): boolean => {
  const viewPermissions = ROLE_PERMISSIONS[role][view];
  return viewPermissions ? viewPermissions.includes(action) : false;
};

/**
 * Verifica si un rol puede acceder a una vista
 */
export const canAccessView = (role: UserRole, view: ViewKey): boolean => {
  return ROLE_ACCESSIBLE_VIEWS[role].includes(view);
};
