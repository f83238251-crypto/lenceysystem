## Sistema de Roles y Permisos - Lencey System

### Descripción General

El sistema implementa un control de acceso basado en roles (RBAC) que permite restringir el acceso a diferentes módulos de la aplicación según el perfil del usuario.

### Roles Disponibles

#### 1. ADMIN (Administrador)
- **Acceso Total**: Puede acceder a todos los módulos
- **Permisos**:
  - Panel de Control: Leer
  - Inventario: Crear, Leer, Actualizar, Eliminar, Ver Precios
  - Clientes: Crear, Leer, Actualizar, Eliminar
  - Cotizaciones: Crear, Leer, Actualizar, Eliminar, Exportar
  - Mantenimiento: Leer, Actualizar
  - Órdenes de Servicio: Crear, Leer, Actualizar, Eliminar, Completar Orden, Devolver Herramientas
  - Reportes: Leer, Ver Reportes, Exportar
  - Gestión de Usuarios: Crear, Actualizar Roles

#### 2. VENTAS (Personal de Ventas)
- **Acceso Limitado**: Solo a módulos comerciales
- **Módulos Accesibles**: Dashboard, Inventario, Clientes, Cotizaciones
- **Restricciones**:
  - No puede ver precios de compra (solo precios de venta)
  - No puede eliminar registros
  - No puede crear órdenes de servicio
  - No puede acceder a reportes financieros
- **Permisos**:
  - Inventario: Leer (solo precios de venta)
  - Clientes: Crear, Leer, Actualizar (sin eliminar)
  - Cotizaciones: Crear, Leer, Actualizar, Exportar

#### 3. TÉCNICO (Técnico de Campo)
- **Acceso Restringido**: Solo a órdenes de servicio
- **Módulos Accesibles**: Órdenes de Servicio
- **Funcionalidades**:
  - Ver órdenes asignadas
  - Marcar órdenes como completadas
  - Reportar devolución de herramientas (sin daño o dañadas)
- **Restricciones**:
  - No puede ver precios de compra
  - No puede acceder a reportes de ventas
  - No puede eliminar órdenes
  - No puede ver información de clientes (excepto en órdenes)

### Arquitectura Técnica

#### 1. Estructura de Datos

**Colección `users` en Firestore**:
```typescript
{
  uid: string;
  email: string;
  displayName: string;
  role: 'ADMIN' | 'VENTAS' | 'TÉCNICO';
  createdAt: Date;
  updatedAt: Date;
}
```

#### 2. Archivo de Permisos (`src/firebase/permissions.ts`)

Define:
- Tipos: `UserRole`, `UserProfile`, `ViewKey`, `ActionKey`
- Matriz `ROLE_PERMISSIONS`: Mapea roles a vistas a acciones permitidas
- Funciones helper: `hasPermission()`, `canAccessView()`

#### 3. Servicio de Autenticación (`src/firebase/authService.ts`)

Funciones principales:
- `createUserWithRole()`: Crea usuario con rol asignado
- `getUserProfile()`: Obtiene perfil del usuario incluyendo rol
- `loginWithProfile()`: Login que retorna perfil con rol
- `updateUserRole()`: Actualiza rol (solo para ADMIN)
- `getAllUsers()`: Obtiene lista de usuarios (solo para ADMIN)
- `onAuthStateChangedWithProfile()`: Observable de cambios de autenticación

#### 4. Hook `usePermissions()`

Proporciona:
```typescript
{
  user: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  error: string | null;
  hasPermission: (view: ViewKey, action: ActionKey) => boolean;
  canAccessView: (view: ViewKey) => boolean;
}
```

#### 5. HOC `withRole()`

Protege componentes/vistas:
```typescript
const ProtectedView = withRole(MyView, { requiredView: 'inventory' });
```

Comportamiento:
- Muestra loading mientras verifica permisos
- Redirige a página 403 si no tiene permiso
- Renderiza componente si tiene acceso

#### 6. Componente `<PermissionGate />`

Controla renderizado condicional:
```tsx
<PermissionGate view="inventory" action="delete">
  <DeleteButton />
</PermissionGate>
```

Usa el prop `fallback` para mostrar alternativa si no hay permiso.

#### 7. Componente `<RoleBased />`

Renderiza basado en rol:
```tsx
<RoleBased roles={['ADMIN', 'VENTAS']}>
  <SalesPanel />
</RoleBased>
```

### Implementación en App

#### En `App.tsx`:
```typescript
// Proteger vistas con HOC
const ProtectedInventory = withRole(InventoryView, { requiredView: 'inventory' });
```

#### En NavBar:
```typescript
// NavButton verifica permisos antes de renderizar
const NavButton = ({ view, ... }) => {
  const { canAccessView } = usePermissions();
  if (!canAccessView(view)) return null;
  return <button>...</button>;
};
```

#### En componentes:
```typescript
// Ocultar botones/acciones según permisos
<PermissionGate view="inventory" action="delete">
  <Trash2Icon />
</PermissionGate>
```

### Flujo de Autorización

1. **Autenticación**:
   - Usuario se autentica con email/contraseña
   - Llamada a `loginWithProfile()` que retorna `UserProfile` con rol

2. **Inicialización**:
   - App carga, `usePermissions()` se inicializa
   - Obtiene perfil del usuario autenticado desde Firestore
   - Extrae rol del usuario

3. **Protección de Rutas**:
   - Cada vista es envuelta con `withRole()`
   - Si no tiene acceso, muestra página 403

4. **Visibilidad de Elementos**:
   - NavBar oculta vistas no permitidas
   - `PermissionGate` oculta botones/acciones restringidas
   - Tooltips indican por qué está deshabilitado (opcional)

### Casos de Uso Prácticos

#### Crear un nuevo usuario con rol VENTAS:
```typescript
import { createUserWithRole } from '@/firebase';

const user = await createUserWithRole(
  'vendedor@empresa.com',
  'password123',
  'Juan Vendedor',
  'VENTAS'
);
```

#### Verificar permiso en componente:
```typescript
const { hasPermission } = usePermissions();

if (hasPermission('inventory', 'delete')) {
  // Mostrar botón eliminar
}
```

#### Cambiar rol de usuario (solo ADMIN):
```typescript
import { updateUserRole } from '@/firebase';

await updateUserRole('user-uid', 'TÉCNICO');
```

### Restricciones Implementadas

#### VENTAS no puede:
- ❌ Eliminar productos
- ❌ Eliminar clientes
- ❌ Ver precios de compra
- ❌ Acceder a órdenes de servicio
- ❌ Ver reportes

#### TÉCNICO no puede:
- ❌ Crear órdenes (solo ver asignadas)
- ❌ Ver precios
- ❌ Ver clientes
- ❌ Acceder a inventario
- ❌ Crear cotizaciones
- ❌ Ver reportes

### Mensajes de Error

Cuando un usuario intenta acceder a un recurso restringido:

**Página 403**:
```
403 Acceso Denegado
Tu rol (TÉCNICO) no tiene permiso para acceder a esta sección.
Contacta con tu administrador si crees que esto es un error.
```

**Componente oculto**: Sin mensaje (simplemente no se renderiza)

**NavBar**: Botón no se muestra

### Extensibilidad

Para agregar nuevos permisos:

1. Actualizar `ROLE_PERMISSIONS` en `permissions.ts`:
```typescript
ROLE_PERMISSIONS: {
  ADMIN: {
    nuevaVista: ['create', 'read', 'update', 'delete'],
    ...
  },
  ...
}
```

2. Usar en componente:
```typescript
<PermissionGate view="nuevaVista" action="create">
  <CreateButton />
</PermissionGate>
```

### Estado de Implementación

✅ Sistema de roles completamente funcional
✅ HOC `withRole()` protegiendo vistas
✅ NavBar dinámico según permisos
✅ `PermissionGate` para control granular
✅ Gestión de usuarios (UsersManagement)
✅ Matriz de permisos extensible
✅ TypeScript con tipos seguros
✅ Sin permisos hardcodeados

### Próximos Pasos (Opcional)

- Agregar auditoría de acceso
- Implementar logs de acciones por usuario
- Crear dashboard de gestión de permisos
- Implementar tokens con expiración
- Agregar two-factor authentication (2FA)
