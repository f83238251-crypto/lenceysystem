# Instalación y Configuración - Sistema de Notificaciones (Fase 9)

## Requisitos Previos

- ✅ Lencey System Fase 8 (RBAC) completada
- ✅ Firebase Firestore configurado
- ✅ React 18+, TypeScript 5+
- ✅ lucide-react instalado
- ✅ @fluentui/react instalado

## Pasos de Instalación

### 1. Archivos ya creados

Los siguientes archivos ya han sido creados automáticamente:

```
src/
├── components/
│   └── NotificationBell.tsx          ✨ NUEVO
├── firebase/
│   ├── notificationService.ts        ✨ NUEVO
│   └── maintenanceNotificationTrigger.ts  ✨ NUEVO
├── hooks/
│   └── useNotifications.ts           ✨ NUEVO
└── views/
    └── ...
```

### 2. Cambios realizados

**src/components/index.ts**
```typescript
// Agregar export
export { NotificationBell } from './NotificationBell';
```

**src/components/NavBar.tsx**
```typescript
// Importar NotificationBell
import { NotificationBell } from '@/components/NotificationBell';

// En el JSX, agregar a la derecha:
<NotificationBell />
```

**src/App.tsx**
```typescript
// Importar trigger
import { startMaintenanceNotificationCheck } from '@/firebase/maintenanceNotificationTrigger'

// En useEffect, iniciar verificación:
useEffect(() => {
  const stopCheck = startMaintenanceNotificationCheck(3600000);
  return () => stopCheck();
}, []);
```

## Verificación

### 1. Compilación
```bash
cd c:\lenceysystem
npm run build
```

Debe mostrar: ✅ **2810 modules transformed**

### 2. TypeScript
```bash
npm run type-check
# o simplemente ejecutar en VSCode
```

No debe haber errores en:
- `src/components/NotificationBell.tsx`
- `src/firebase/notificationService.ts`
- `src/hooks/useNotifications.ts`
- `src/firebase/maintenanceNotificationTrigger.ts`
- `src/App.tsx` (lines 1-5)
- `src/components/NavBar.tsx` (lines 1-5)

### 3. Iniciar aplicación
```bash
npm run dev
```

Visitar `http://localhost:5173`

## Configuración de Firebase

### 1. Security Rules (Firestore)

Agregar a las reglas de seguridad:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ... reglas existentes ...
    
    match /notifications/{notification=**} {
      // Leer: solo si el rol del usuario coincide con recipientRole
      allow read: if request.auth != null && 
                     request.auth.token.role == resource.data.recipientRole;
      
      // Crear: solo ADMIN y el servicio backend
      allow create: if request.auth != null && 
                       request.auth.token.role == 'ADMIN';
      
      // Actualizar: solo isRead y updatedAt por el dueño
      allow update: if request.auth != null &&
                       request.auth.token.role == resource.data.recipientRole &&
                       request.resource.data.diff(resource.data).affectedKeys()
                         .hasOnly(['isRead', 'updatedAt']);
      
      // Eliminar: solo ADMIN
      allow delete: if request.auth != null && 
                       request.auth.token.role == 'ADMIN';
    }
  }
}
```

### 2. Índices de Firestore (Opcional pero Recomendado)

Para optimizar queries, crear índices:

```
Colección: notifications
Índices compuestos:
  - recipientRole (Asc) + isRead (Asc) + createdAt (Desc)
  - type (Asc) + relatedData.clientId (Asc)
```

Para crear automáticamente, ejecutar consulta en consola y seguir prompts.

## Testeo Manual

### 1. Crear notificación de prueba

En la consola del navegador (DevTools):

```javascript
// Importar función
import { createMaintenanceNotification } from 'src/firebase/notificationService'

// Crear notificación
await createMaintenanceNotification(
  "Acme Corp",
  "Compresor XR-500", 
  new Date(),  // Fecha vencida (hoy)
  "test_client_id"
)
```

### 2. Verificar campana

- Debe aparecer punto azul en el icono de campana
- Al hacer clic, debe mostrarse el dropdown
- Debe aparecer la notificación con titulo, mensaje y fecha

### 3. Marcar como leída

- Clic en notificación o botón X
- Debe desaparecer del dropdown
- Punto azul debe desaparecer si no hay más sin leer

### 4. Verificar trigger automático

```javascript
// En consola, ejecutar manualmente
import { checkAndCreateMaintenanceNotifications } from 'src/firebase/maintenanceNotificationTrigger'
await checkAndCreateMaintenanceNotifications()
```

Debe crear notificaciones para todos los clientes con mantenimiento vencido.

## Configuración Avanzada

### Cambiar intervalo de verificación

**Archivo**: `src/App.tsx`

```typescript
// Línea ~20
const stopCheck = startMaintenanceNotificationCheck(1800000); // 30 minutos
// Valores posibles:
// 300000 = 5 minutos (testing)
// 1800000 = 30 minutos
// 3600000 = 1 hora (default)
// 86400000 = 1 día
```

### Cambiar intervalo de auto-refresh

**Archivo**: `src/hooks/useNotifications.ts`

```typescript
// Línea ~35
const interval = setInterval(fetchNotificationsSync, 60000); // 1 minuto
// Valores posibles:
// 10000 = 10 segundos (máximo polling)
// 30000 = 30 segundos (default)
// 60000 = 1 minuto
```

### Personalizar colores

**Archivo**: `src/components/NotificationBell.tsx`

```typescript
const getNotificationColor = (type: string): string => {
  switch (type) {
    case 'MAINTENANCE':
      return '#DC2626'; // Cambiar a tu color
    // ... etc
  }
};
```

## Troubleshooting

### Problema: No aparece la campana
**Solución**: 
1. Verificar que NotificationBell esté exportado en `src/components/index.ts`
2. Verificar que se importe en `NavBar.tsx`
3. Limpiar cache: `Ctrl+Shift+Delete` en navegador

### Problema: Notificaciones no aparecen
**Solución**:
1. Verificar que el usuario tiene rol VENTAS
2. Verificar que hay clientes con `nextMaintenanceDate` ≤ hoy
3. Ejecutar `checkAndCreateMaintenanceNotifications()` manualmente
4. Verificar Firestore está activo

### Problema: Errores de TypeScript
**Solución**:
1. Ejecutar `npm run build` para ver errores completos
2. Verificar que todas las importaciones sean correctas
3. Limpiar `node_modules` y reinstalar: `rm -r node_modules && npm install`

## Monitoreo en Producción

### Verificar en Firestore Console

1. Ir a `Firebase Console > Firestore > notifications`
2. Debe haber documentos con estructura:
   ```
   {
     recipientRole: "VENTAS",
     type: "MAINTENANCE",
     isRead: false/true,
     createdAt: timestamp,
     ...
   }
   ```

### Monitorear uso

```javascript
// En console, ver cantidad de notificaciones
db.collection('notifications').where('isRead', '==', false).get()
  .then(snap => console.log(`Notificaciones sin leer: ${snap.size}`))
```

## Próximos Pasos Recomendados

1. **Cloud Functions**: Implementar Cloud Function para trigger automático sin depender de cliente
   - `functions/src/notifications/maintenanceCheck.ts`
   - Scheduled: cada hora o diariamente

2. **Email Notifications**: Enviar emails para alertas críticas
   - Integración con SendGrid o similar

3. **Archive**: Limpiar notificaciones antiguas (>30 días)
   - Cloud Function con Schedule

4. **Analytics**: Registrar cuántas notificaciones se leen
   - Métrica para mejorar UX

## Documentación Relacionada

- [NOTIFICATIONS_SYSTEM.md](./NOTIFICATIONS_SYSTEM.md) - Documentación técnica completa
- [PHASE_9_COMPLETION.md](./PHASE_9_COMPLETION.md) - Resumen de implementación
- [ROLES_PERMISSIONS_GUIDE.md](./ROLES_PERMISSIONS_GUIDE.md) - Sistema RBAC (Fase 8)

## Soporte

Para problemas o preguntas sobre el sistema de notificaciones:

1. Verificar `NOTIFICATIONS_SYSTEM.md` sección Troubleshooting
2. Revisar Firebase Firestore Console
3. Ejecutar tests manuales desde consola
4. Verificar DevTools > Network para ver requests a Firestore
