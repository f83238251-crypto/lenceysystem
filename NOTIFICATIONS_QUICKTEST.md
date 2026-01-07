# Quick Test Guide - Sistema de Notificaciones (Fase 9)

## ⚡ Validación Rápida (5 minutos)

### 1. Verificación de Archivos ✅

```bash
# Ejecutar desde terminal en c:\lenceysystem

# Verificar que todos los archivos existen
Test-Path src/components/NotificationBell.tsx          # Should: True
Test-Path src/firebase/notificationService.ts          # Should: True
Test-Path src/hooks/useNotifications.ts                # Should: True
Test-Path src/firebase/maintenanceNotificationTrigger.ts # Should: True
```

### 2. Compilación ✅

```bash
cd c:\lenceysystem
npm run build

# Debe mostrar: ✓ 2810 modules transformed
# Debe completar sin errores: ERROR (/src/components/NotificationBell.tsx) NO
```

### 3. Ejecución ✅

```bash
npm run dev

# Debe abrir http://localhost:5173
# No debe haber errores en console del navegador
```

## 🧪 Test de Funcionalidad

### Test 1: Campana Visible

**Pasos:**
1. Abrir aplicación en navegador
2. Login como usuario con rol VENTAS
3. Ir a NavBar (arriba a la derecha)

**Resultado esperado:**
- ✅ Icono de campana visible en el lado derecho
- ✅ SIN punto azul (no hay notificaciones sin leer)
- ✅ Campana interactiva (mouse hover cambia color de fondo)

### Test 2: Crear Notificación

**Pasos:**
1. Abrir DevTools (F12)
2. Ir a Console
3. Ejecutar:

```javascript
import { createMaintenanceNotification } from 'src/firebase/notificationService'

createMaintenanceNotification(
  "Test Client",
  "Test Equipment",
  new Date(),  // Hoy
  "test_123"
).then(() => console.log('✅ Notificación creada'))
```

**Resultado esperado:**
- ✅ Console muestra: "✅ Notificación creada"
- ✅ Punto azul aparece en campana
- ✅ Contador muestra "1" u otra cantidad

### Test 3: Dropdown Abierto

**Pasos:**
1. Click en la campana
2. Debe abrirse dropdown

**Resultado esperado:**
- ✅ Dropdown aparece debajo de campana
- ✅ Muestra "Notificaciones (1)"
- ✅ Muestra la notificación con:
  - Línea roja indicadora de tipo
  - "Test Equipment" como título
  - Tipo "Mantenimiento"
  - Mensaje descriptivo
  - Fecha/hora
  - Botón X rojo

### Test 4: Marcar como Leída

**Pasos:**
1. Estar con dropdown abierto
2. Click en el botón X rojo de la notificación

**Resultado esperado:**
- ✅ Notificación desaparece del dropdown
- ✅ Punto azul de campana desaparece
- ✅ Dropdown ahora muestra "No hay notificaciones"

### Test 5: Cerrar Dropdown

**Pasos:**
1. Abrir dropdown
2. Click fuera del dropdown (en página)

**Resultado esperado:**
- ✅ Dropdown se cierra automáticamente
- ✅ Campana sigue visible
- ✅ Punto azul permanece si hay notificaciones sin leer

## 🔧 Test Trigger Automático

### Test 6: Verificación Manual

**Pasos:**
1. Asegurarse de tener al menos un cliente con equipo instalado
2. Editar fecha de mantenimiento a HOY (en Firebase o app)
3. Ejecutar en console:

```javascript
import { checkAndCreateMaintenanceNotifications } from 'src/firebase/maintenanceNotificationTrigger'

checkAndCreateMaintenanceNotifications()
  .then(() => console.log('✅ Verificación completada'))
  .catch(err => console.error('❌ Error:', err))
```

**Resultado esperado:**
- ✅ Console muestra: "✅ Verificación completada"
- ✅ Se crean notificaciones para mantenimientos vencidos
- ✅ Punto azul aparece en campana

## 📊 Test de Performance

### Test 7: Auto-Refresh

**Pasos:**
1. Abrir DevTools > Network > XHR Filter
2. Ver el dropdown
3. Esperar 30+ segundos (sin hacer nada)

**Resultado esperado:**
- ✅ Se ve request a Firestore cada ~30s
- ✅ Notificaciones se actualizan automáticamente
- ✅ Sin lag o delays notables

### Test 8: Multi-Notificaciones

**Pasos:**
1. Crear 5-10 notificaciones (repetir Test 2)
2. Abrir dropdown

**Resultado esperado:**
- ✅ Dropdown muestra todas
- ✅ Scroll funciona si hay muchas
- ✅ Performance sigue siendo bueno
- ✅ Contador actualiza correctamente

## 🔐 Test de Seguridad

### Test 9: Filtrado por Rol

**Pasos:**
1. Login como VENTAS
2. Crear notificación para VENTAS
3. Logout
4. Login como TÉCNICO

**Resultado esperado:**
- ✅ VENTAS ve su notificación
- ✅ TÉCNICO NO ve notificación de VENTAS
- ✅ Dropdown vacío para TÉCNICO

### Test 10: isRead Flag

**Pasos:**
1. Crear 2 notificaciones
2. Marcar 1 como leída
3. Ir a Firebase Firestore

**Resultado esperado:**
- ✅ En Firestore, notificación tiene isRead: true
- ✅ Otra notificación tiene isRead: false
- ✅ useNotifications solo muestra la sin leer

## 🐛 Checklist de Bugs Comunes

| Bug | Síntoma | Solución |
|-----|---------|----------|
| Campana no aparece | No se ve icono | Verificar NavBar imports |
| Punto no aparece | Sin indicador azul | Verificar getUnreadNotifications() |
| Dropdown no abre | Click no funciona | Verificar onClick handler |
| Notificaciones viejas | Muchas acumuladas | Limpiar en Firestore |
| Lag al abrir | Dropdown lento | Reducir número de notificaciones |
| Duplicados | Misma notificación 2x | Esperar 24h para duplicado |

## 📋 Checklist Final

- [ ] 2810 módulos se compilan sin errores
- [ ] Campana visible en NavBar
- [ ] Punto azul aparece con notificaciones
- [ ] Dropdown abre/cierra correctamente
- [ ] Notificaciones creadas aparecen
- [ ] Marcar como leída funciona
- [ ] Auto-refresh cada 30s funciona
- [ ] Trigger manual crea notificaciones
- [ ] Filtrado por rol funciona
- [ ] Firestore muestra documentos correctos
- [ ] Sin errores en Console
- [ ] Sin errores TypeScript

## 📞 Si algo falla

1. **Verificar Console del navegador** (F12 > Console)
2. **Verificar Firestore** (¿existen documentos?)
3. **Ejecutar build nuevamente**: `npm run build`
4. **Limpiar cache**: `Ctrl+Shift+Delete`
5. **Reiniciar dev server**: Detener y `npm run dev`
6. **Ver NOTIFICATIONS_SYSTEM.md** sección Troubleshooting

## ✨ Happy Testing!

Si todos los tests pasan, el sistema de notificaciones está listo para producción.

```
████████████████████████████ 100% ✅
```
