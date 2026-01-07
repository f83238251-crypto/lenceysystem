# Sistema de Notificaciones Internas - Lencey System

## Descripción General

El sistema de notificaciones internas proporciona alertas en tiempo real para eventos importantes del sistema, especialmente para actividades de mantenimiento de equipos.

## Características

### 1. Tipos de Notificaciones
- **MAINTENANCE**: Alertas de mantenimiento vencido
- **ORDER_COMPLETED**: Notificaciones de órdenes de servicio completadas
- **SYSTEM**: Notificaciones del sistema general
- **ALERT**: Alertas críticas

### 2. Roles Receptores
Las notificaciones se dirigen a roles específicos:
- **VENTAS**: Recibe notificaciones de mantenimiento y órdenes completadas
- **TÉCNICO**: Recibe notificaciones de órdenes asignadas
- **ADMIN**: Recibe notificaciones críticas del sistema

### 3. Características de la UI

#### Campana de Notificaciones (NotificationBell)
- Ubicada en el lado derecho del NavBar
- Muestra un punto azul (`#3B82F6`) cuando hay notificaciones sin leer
- Indicador de cantidad de notificaciones sin leer
- Dropdown interactivo al hacer clic

#### Dropdown de Notificaciones
- Muestra hasta 400px de altura con scroll
- Cada notificación incluye:
  - Indicador de color según tipo
  - Título y tipo de notificación
  - Mensaje descriptivo
  - Fecha y hora
  - Botón X para marcar como leída
- Opción "Ver todas las notificaciones" en el footer
- Contador de notificaciones sin leer en el header

#### Estilos y Colores
```typescript
MAINTENANCE: #DC2626 (Rojo)
ORDER_COMPLETED: #059669 (Verde)
ALERT: #EA580C (Naranja)
DEFAULT: #6B7280 (Gris)
```

## Arquitectura Técnica

### Archivos Componentes

#### 1. **src/firebase/notificationService.ts**
Servicio backend para gestionar notificaciones en Firestore.

**Tipos:**
```typescript
interface Notification {
  id: string;
  recipientRole: UserRole;
  type: NotificationType;
  title: string;
  message: string;
  relatedData: Record<string, any>;
  isRead: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

type NotificationType = 'MAINTENANCE' | 'ORDER_COMPLETED' | 'SYSTEM' | 'ALERT';
```

**Funciones Principales:**
- `createNotification()`: Crea una notificación en Firestore
- `getNotificationsByRole()`: Obtiene notificaciones por rol
- `getUnreadNotifications()`: Obtiene solo notificaciones sin leer
- `markNotificationAsRead()`: Marca como leída
- `markAllNotificationsAsRead()`: Marca todas como leídas
- `deleteNotification()`: Elimina una notificación
- `createMaintenanceNotification()`: Helper para alertas de mantenimiento
- `createOrderCompletedNotification()`: Helper para órdenes completadas

#### 2. **src/hooks/useNotifications.ts**
Hook personalizado para gestionar estado y interacciones de notificaciones.

**Estado Retornado:**
```typescript
{
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
}
```

**Características:**
- Integración con `usePermissions` para filtrado por rol
- Auto-refresh cada 30 segundos
- Manejo de errores con feedback al usuario
- Sincronización automática con Firebase

#### 3. **src/components/NotificationBell.tsx**
Componente UI de la campana de notificaciones.

**Props:** Ninguna (usa `useNotifications` internamente)

**Funcionalidades:**
- Campana con icono de lucide-react
- Punto azul indicador de notificaciones sin leer
- Dropdown con lista de notificaciones
- Click cierra el dropdown automáticamente
- Estilos interactivos con hover
- Responsive (máx. 95vw)

#### 4. **src/firebase/maintenanceNotificationTrigger.ts**
Trigger automático para crear notificaciones de mantenimiento vencido.

**Funciones:**
- `checkAndCreateMaintenanceNotifications()`: Verifica todos los clientes y crea notificaciones para mantenimientos vencidos
- `startMaintenanceNotificationCheck()`: Inicia un intervalo que ejecuta la verificación periódicamente

**Lógica:**
1. Obtiene todos los clientes
2. Itera sobre los equipos instalados de cada cliente
3. Verifica si `nextMaintenanceDate` es hoy o anterior
4. Evita crear notificaciones duplicadas (verifica últimas 24 horas)
5. Crea una notificación para el rol VENTAS

## Integración en App.tsx

```typescript
import { startMaintenanceNotificationCheck } from '@/firebase/maintenanceNotificationTrigger'

function App() {
  useEffect(() => {
    // Iniciar verificación cada 1 hora
    const stopCheck = startMaintenanceNotificationCheck(3600000);
    return () => stopCheck();
  }, []);
  
  // ...rest of component
}
```

## Integración en NavBar.tsx

```typescript
import { NotificationBell } from '@/components/NotificationBell'

// En el JSX, agregar:
<NotificationBell />
```

## Flujo de Datos

```
Cliente tiene equipos instalados
        ↓
Cada equipo tiene nextMaintenanceDate
        ↓
maintenanceNotificationTrigger verifica fechas
        ↓
Si nextMaintenanceDate <= hoy, crea notificación
        ↓
notificationService.createMaintenanceNotification()
        ↓
Notificación se guarda en Firestore (collection: notifications)
        ↓
useNotifications poll cada 30s
        ↓
NotificationBell recibe notificaciones y muestra UI
```

## Esquema de Firestore

### Colección: notifications

```typescript
{
  id: "uuid",
  recipientRole: "VENTAS",
  type: "MAINTENANCE",
  title: "Mantenimiento Vencido",
  message: "Acme Corp requiere mantenimiento de Compresor XR-500. Fecha vencida: 15 ene 2024",
  relatedData: {
    clientName: "Acme Corp",
    equipmentName: "Compresor XR-500",
    nextMaintenanceDate: Date,
    clientId: "client_123"
  },
  isRead: false,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## Configuración

### Intervalo de Verificación de Mantenimiento

Por defecto: **3600000 ms (1 hora)**

Para cambiar, editar en `App.tsx`:
```typescript
startMaintenanceNotificationCheck(1800000); // 30 minutos
```

### Intervalo de Auto-refresh del Hook

Por defecto: **30000 ms (30 segundos)**

Para cambiar, editar en `useNotifications.ts`:
```typescript
const interval = setInterval(fetchNotificationsSync, 60000); // 1 minuto
```

## Casos de Uso

### 1. Crear Notificación de Mantenimiento Manual
```typescript
import { createMaintenanceNotification } from '@/firebase/notificationService'

await createMaintenanceNotification(
  "Acme Corp",
  "Compresor XR-500",
  new Date('2024-01-15'),
  "client_123"
);
```

### 2. Obtener Notificaciones sin Leer
```typescript
import { getUnreadNotifications } from '@/firebase/notificationService'

const notifications = await getUnreadNotifications('VENTAS');
```

### 3. Marcar Todas como Leídas
```typescript
const { markAllAsRead } = useNotifications();
await markAllAsRead();
```

## Permisos y Seguridad

Las notificaciones están protegidas por:
1. **Firestore Security Rules**: Validar que el usuario tenga el rol correcto
2. **Cliente**: `useNotifications` filtra por rol automáticamente
3. **RBAC**: Solo VENTAS ve notificaciones de mantenimiento

## Testing

### Crear Notificaciones de Prueba

En la consola del navegador:
```javascript
import { createMaintenanceNotification } from 'src/firebase/notificationService'

createMaintenanceNotification(
  "Cliente Prueba",
  "Equipo Prueba",
  new Date(),
  "test_client"
)
```

### Trigger Manual

```javascript
import { checkAndCreateMaintenanceNotifications } from 'src/firebase/maintenanceNotificationTrigger'

checkAndCreateMaintenanceNotifications()
```

## Futuras Mejoras

1. **Cloud Functions**: Implementar Cloud Function para ejecutar trigger automáticamente sin depender del cliente
2. **Email Notifications**: Enviar emails a usuarios cuando hay notificaciones críticas
3. **Notificaciones Push**: Implementar PWA para notificaciones del sistema operativo
4. **Webhooks**: Integración con Slack o Teams para alertas críticas
5. **Archive**: Sistema para archivar/eliminar notificaciones antiguas
6. **Categorías**: Permitir filtrar notificaciones por categoría
7. **Preferencias**: Que cada usuario configure qué notificaciones quiere recibir

## Troubleshooting

### No aparecen notificaciones
1. Verificar que el usuario tiene rol VENTAS
2. Verificar que hay mantenimientos con `nextMaintenanceDate` vencida
3. Ejecutar `checkAndCreateMaintenanceNotifications()` manualmente
4. Verificar Firebase Firestore está funcionando

### Notificaciones duplicadas
1. Aumentar intervalo de verificación
2. El sistema ya evita duplicados en las últimas 24 horas
3. Limpiar manualmente notificaciones duplicadas en Firestore

### Performance
- Hook utiliza polling (30s) en lugar de listeners en tiempo real para reducir costos
- Considerar Cloud Functions para producción
- Limitar número de notificaciones retenidas (ej: últimas 100)
