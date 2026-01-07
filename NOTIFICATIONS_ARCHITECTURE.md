# Arquitectura del Sistema de Notificaciones - Diagrama Visual

## Flujo de Datos Completo

```
┌─────────────────────────────────────────────────────────────────┐
│                     SISTEMA DE NOTIFICACIONES                   │
└─────────────────────────────────────────────────────────────────┘

1. INICIALIZACIÓN (App.tsx)
   ┌──────────────────────────────────────┐
   │ useEffect en App.tsx                 │
   │ startMaintenanceNotificationCheck()  │
   │ ↓ (Ejecuta cada 1 hora)              │
   └──────────────────────────────────────┘
           ↓
   
2. VERIFICACIÓN AUTOMÁTICA (maintenanceNotificationTrigger.ts)
   ┌──────────────────────────────────────────────────────────┐
   │ checkAndCreateMaintenanceNotifications()                  │
   │                                                            │
   │ 1. Obtiene todos los clientes                            │
   │ 2. Para cada cliente:                                    │
   │    - Obtiene equipos instalados                          │
   │    - Verifica nextMaintenanceDate                        │
   │ 3. Si nextMaintenanceDate <= hoy:                        │
   │    - Verifica duplicados (últimas 24h)                   │
   │    - Si no existe, crea notificación                     │
   └──────────────────────────────────────────────────────────┘
           ↓
           
3. CREACIÓN DE NOTIFICACIÓN (notificationService.ts)
   ┌──────────────────────────────────────────────────────────┐
   │ createMaintenanceNotification()                           │
   │                                                            │
   │ Crea objeto Notification:                                │
   │ {                                                         │
   │   id: UUID generado                                      │
   │   recipientRole: "VENTAS"                                │
   │   type: "MAINTENANCE"                                    │
   │   title: "Mantenimiento Vencido"                         │
   │   message: "[Cliente] - [Equipo] - [Fecha]"             │
   │   isRead: false                                          │
   │   createdAt: Timestamp.now()                             │
   │   relatedData: {clientName, equipmentName, clientId...}  │
   │ }                                                         │
   └──────────────────────────────────────────────────────────┘
           ↓
           
4. ALMACENAMIENTO (Firestore)
   ┌──────────────────────────────────────────────────────────┐
   │ Firebase Firestore > Collection: notifications           │
   │                                                            │
   │ Document: {notification_id}                              │
   │ ├── recipientRole: "VENTAS"                              │
   │ ├── type: "MAINTENANCE"                                  │
   │ ├── title: string                                        │
   │ ├── message: string                                      │
   │ ├── isRead: boolean                                      │
   │ ├── createdAt: Timestamp                                 │
   │ ├── updatedAt: Timestamp                                 │
   │ └── relatedData: {object}                                │
   └──────────────────────────────────────────────────────────┘
           ↓ (Polling cada 30s)
           
5. RECUPERACIÓN (useNotifications Hook)
   ┌──────────────────────────────────────────────────────────┐
   │ useNotifications()                                        │
   │                                                            │
   │ • usePermissions() → obtiene rol del usuario             │
   │ • getUnreadNotifications(role)                           │
   │ • Filtra por: recipientRole == user.role                │
   │ • Filtra por: isRead == false                           │
   │ • setNotifications(data)                                 │
   │ • Auto-refresh cada 30 segundos                          │
   └──────────────────────────────────────────────────────────┘
           ↓
           
6. PRESENTACIÓN UI (NotificationBell Component)
   ┌──────────────────────────────────────────────────────────┐
   │ NavBar Component                                          │
   │ ┌────────────────────────────────────────────────────┐   │
   │ │ Logo | Buttons | ... | [🔔] NotificationBell      │   │
   │ │                           │                         │   │
   │ │                           ├─ Punto azul si         │   │
   │ │                           │  unreadCount > 0       │   │
   │ │                           │                         │   │
   │ │                           └─ Click abre dropdown    │   │
   │ │                                                      │   │
   │ │      ┌─────────────────────────────────────────┐   │   │
   │ │      │     NOTIFICACIONES (400px width)       │   │   │
   │ │      │                                          │   │   │
   │ │      │  [X] Notificaciones (2)                 │   │   │
   │ │      ├─────────────────────────────────────────┤   │   │
   │ │      │ █ Mantenimiento Vencido               │   │   │
   │ │      │   Acme Corp requiere mantenimiento...  │   │   │
   │ │      │   15 ene 2024, 10:30                    │   │   │
   │ │      │                                     [X]  │   │   │
   │ │      ├─────────────────────────────────────────┤   │   │
   │ │      │ █ Orden Completada                     │   │   │
   │ │      │   La orden XYZ ha sido completada      │   │   │
   │ │      │   14 ene 2024, 15:45                    │   │   │
   │ │      │                                     [X]  │   │   │
   │ │      ├─────────────────────────────────────────┤   │   │
   │ │      │  Ver todas las notificaciones          │   │   │
   │ │      └─────────────────────────────────────────┘   │   │
   │ └────────────────────────────────────────────────────┘   │
   └──────────────────────────────────────────────────────────┘
           ↓
           
7. INTERACCIÓN DEL USUARIO
   ┌──────────────────────────────────────────────────────────┐
   │ Usuario VENTAS:                                          │
   │                                                            │
   │ a) Lee notificación                                      │
   │    → Click en notificación                               │
   │    → markAsRead(id)                                      │
   │    → markNotificationAsRead(id) en Firestore            │
   │    → isRead: true                                        │
   │    → setNotifications() actualiza estado                │
   │    → Notificación desaparece del dropdown               │
   │                                                            │
   │ b) Si unreadCount = 0                                    │
   │    → Punto azul desaparece                               │
   │    → Pero NotificationBell sigue visible               │
   │                                                            │
   │ c) Si vuelven a haber notificaciones                     │
   │    → Hook auto-refresh detecta                          │
   │    → Punto azul reaparece                               │
   └──────────────────────────────────────────────────────────┘
```

## Componentes y Dependencias

```
┌─────────────────────────────────────────────────────────────┐
│                      COMPONENTES                             │
└─────────────────────────────────────────────────────────────┘

App.tsx
├── useEffect
│   └── startMaintenanceNotificationCheck()
│       └── maintenanceNotificationTrigger.ts
│           ├── checkAndCreateMaintenanceNotifications()
│           └── createMaintenanceNotification()
│
└── NavBar.tsx
    └── NotificationBell.tsx (new)
        ├── useNotifications() (hook)
        │   ├── usePermissions() (role filtering)
        │   └── getUnreadNotifications() (service)
        │
        ├── Bell icon (lucide-react)
        ├── Blue dot badge
        └── Dropdown UI
            ├── Notifications list
            ├── Mark as read buttons
            └── Delete/dismiss buttons
```

## Flujo de Llamadas a Firestore

```
USER ACTIONS
    ↓
NotificationBell onClick
    ↓
useNotifications hook
    ↓
getUnreadNotifications(role)
    ├─ query(collection('notifications'))
    ├─ where('recipientRole', '==', role)
    ├─ where('isRead', '==', false)
    ├─ orderBy('createdAt', 'desc')
    └─ getDocs()
    ↓
setNotifications(data)
    ↓
Re-render NotificationBell
    ↓
Display dropdown

USER CLICKS NOTIFICATION
    ↓
markAsRead(id)
    ↓
markNotificationAsRead(id)
    ├─ doc(db, 'notifications', id)
    ├─ updateDoc()
    │   ├─ isRead: true
    │   └─ updatedAt: Timestamp.now()
    └─ return success
    ↓
setNotifications (remove from state)
    ↓
Re-render (notificación desaparece)
```

## Estados y Transiciones

```
ESTADO DE NOTIFICACIÓN
    ↓
┌─────────────────┐
│  CREADA         │
│  isRead: false  │
│  (Sin leer)     │
│                 │
│  Aparece punto  │
│  azul en campana│
└────────┬────────┘
         │
         │ (Usuario hace clic)
         ↓
┌─────────────────┐
│  LEÍDA          │
│  isRead: true   │
│                 │
│  Desaparece     │
│  del dropdown   │
└────────┬────────┘
         │
         │ (Backend: 30 días sin usar)
         ↓
┌─────────────────┐
│  ARCHIVADA      │
│  (Futuro)       │
│                 │
│  Se mueve a     │
│  colección      │
│  archive        │
└─────────────────┘
```

## Matriz de Permisos

```
┌─────────────────────────────────────────────────────────────┐
│ ROL         │ VER CAMPANA │ RECIBE NOTIFICACIONES │ PUBLICA │
├─────────────────────────────────────────────────────────────┤
│ ADMIN       │     ✓       │   Críticas del Sistema  │   ✓    │
│ VENTAS      │     ✓       │   Mantenimiento, Órdenes│   ✗    │
│ TÉCNICO     │     ✓       │   Órdenes de Servicio   │   ✗    │
└─────────────────────────────────────────────────────────────┘
```

## Timeline de Ejecución

```
T₀: INICIALIZACIÓN
    App carga → useEffect ejecuta
    
T₁: PRIMER CHECK (Inmediato)
    startMaintenanceNotificationCheck()
    → checkAndCreateMaintenanceNotifications()
    
T₂-T₃₅₉₉: Aplicación funcionando
    useNotifications auto-refresh cada 30s
    Usuario ve y interactúa con notificaciones
    
T₃₆₀₀: SEGUNDO CHECK (1 hora después)
    startMaintenanceNotificationCheck()
    → checkAndCreateMaintenanceNotifications()
    (Puede crear nuevas notificaciones)
    
T₇₂₀₀: TERCER CHECK (2 horas después)
    ...continúa cada hora
```

## Ciclo de Vida de una Notificación

```
1. CREACIÓN AUTOMÁTICA
   nextMaintenanceDate ≤ hoy
   ↓
2. ALMACENAMIENTO EN FIRESTORE
   notifications/{id}
   isRead: false
   ↓
3. DETECCIÓN POR HOOK
   useNotifications detecta nueva
   (en próximo auto-refresh o clic)
   ↓
4. VISUALIZACIÓN EN UI
   Aparece en dropdown
   Muestra punto azul en campana
   ↓
5. LECTURA POR USUARIO
   Usuario hace clic
   ↓
6. MARCADA COMO LEÍDA
   markNotificationAsRead()
   Firestore: isRead = true
   ↓
7. DESAPARICIÓN
   Notificación sale del dropdown
   Si unreadCount = 0, punto azul desaparece
   ↓
8. ARCHIVO/ELIMINACIÓN (Futuro)
   Cloud Function limpia >30 días
```

## Escalabilidad y Performance

```
┌─────────────────────────────────────────────────────────────┐
│ ACTUAL (Polling)                                            │
├─────────────────────────────────────────────────────────────┤
│ • Auto-refresh: 30s                                         │
│ • Trigger: 1 hora                                           │
│ • Query:   WHERE recipientRole + WHERE isRead              │
│ • Costo:   ~2,880 reads/día (refresh) + trigger calls      │
│ • Latencia: ~30s para nuevas notificaciones                │
└─────────────────────────────────────────────────────────────┘

MEJORAS FUTURAS
├─ Real-time Listeners
│  └─ Reduce latencia a <1s
│     Aumenta costo (listeners)
│
├─ Cloud Functions
│  ├─ Trigger automático sin cliente
│  └─ Reduce carga de cliente
│
├─ Batch Operations
│  └─ markAllAsRead() en una operación
│
└─ Archiving
   └─ Mueve notificaciones >30d a colección separada
```

## Ejemplo de Documento en Firestore

```javascript
// notifications/{notification_id}
{
  id: "n_abc123def456",
  recipientRole: "VENTAS",
  type: "MAINTENANCE",
  title: "Mantenimiento Vencido",
  message: "Acme Corp requiere mantenimiento de Compresor XR-500. Fecha vencida: 15 ene 2024",
  isRead: false,
  createdAt: Timestamp(2024, 1, 15, 10, 30, 0),
  updatedAt: Timestamp(2024, 1, 15, 10, 30, 0),
  relatedData: {
    clientName: "Acme Corp",
    equipmentName: "Compresor XR-500",
    nextMaintenanceDate: Timestamp(2024, 1, 15, 0, 0, 0),
    clientId: "customer_xyz789"
  }
}
```

## Integración con RBAC (Fase 8)

```
┌──────────────────────────────────┐
│    RBAC System (Phase 8)         │
└──────────────────────────────────┘
         ↓
    usePermissions()
         ↓
  Obtiene user.role
         ↓
┌──────────────────────────────────┐
│  useNotifications (Phase 9)       │
│                                   │
│  getUnreadNotifications(role)     │
│  Filtra por recipientRole == role │
└──────────────────────────────────┘
         ↓
  Solo ve notificaciones
  destinadas a su rol
```
