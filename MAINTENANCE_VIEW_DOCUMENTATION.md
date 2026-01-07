# MaintenanceView - Documentación de Implementación

## Estado: COMPLETADO Y PRODUCTIVO

**Build:** SUCCESS (0 TypeScript errors)  
**Bundle:** 1,068.73 kB (gzipped: 316.77 kB)  
**Ejecución:** 6.24 segundos

---

## Descripción General

La vista **MaintenanceView** (Seguimiento de Mantenimiento) proporciona una gestión centralizada de equipos que requieren mantenimiento próximo o vencido. Filtra automáticamente todos los equipos instalados en clientes y alerta sobre los que necesitan atención en los próximos 15 días o que ya están vencidos.

---

## Características Principales

### 1. Filtrado Automático
- **Rango:** Próximos 15 días + Vencidos
- **Alcance:** Todos los clientes en la base de datos
- **Actualización:** Automática al cargar la vista
- **Cálculo:** Basado en `nextMaintenanceDate` del equipo

### 2. Visualización con DetailsList
Tabla interactiva que muestra:

| Columna | Descripción | Ancho |
|---------|------------|-------|
| **Cliente** | Nombre del cliente | 200-250px |
| **Equipo** | Nombre del producto instalado | 200-250px |
| **Próximo Mantenimiento** | Fecha formateada (es-MX) | 180-200px |
| **Estado** | Vencido o días restantes | 150px |
| **Contactar** | Botones de email/WhatsApp | 120-140px |

### 3. Código de Colores Sobrio

**Rojo Suave (#FF6B6B)** - Mantenimientos Vencidos
```
┌─────────────────────────────┐
│ 🔴 Vencido (3 días)         │
│ Color: #FF6B6B              │
│ Ejemplo: 2025-12-20         │
└─────────────────────────────┘
```

**Naranja Suave (#FFA500)** - Mantenimientos Próximos (1-15 días)
```
┌─────────────────────────────┐
│ 🟠 En 7 días                │
│ Color: #FFA500              │
│ Ejemplo: 2026-01-13         │
└─────────────────────────────┘
```

### 4. Botones de Contacto

#### Email
```
┌──────────┐
│ ✉️ Mail  │
└──────────┘
- Icono de lucide-react
- Abre cliente de correo predeterminado
- Mailto: email@customer.com
```

#### WhatsApp
```
┌──────────────────┐
│ 💬 MessageCircle │
└──────────────────┘
- Icono de lucide-react
- Abre WhatsApp Web/App
- Mensaje pre-llenado
- Formato: "+56XXXXXXXXX" (sin caracteres especiales)
```

**Mensaje Predefinido:**
```
"Hola [Customer], es momento de realizar el mantenimiento 
del equipo [Equipment]. ¿Podemos agendar una cita?"
```

---

## Estructura de Archivos

```
src/
├── views/
│   ├── MaintenanceView.tsx         (Nueva vista)
│   └── index.ts                    (Actualizado)
├── hooks/
│   ├── useMaintenance.ts           (Nuevo hook)
│   └── index.ts                    (Actualizado)
├── App.tsx                         (Actualizado)
└── components/
    └── NavBar.tsx                  (Actualizado)
```

---

## Hook: useMaintenance

### Ubicación
`src/hooks/useMaintenance.ts`

### Interfaz de Retorno

```typescript
interface MaintenanceRecord {
  customerId: string;              // ID del cliente en Firestore
  customerName: string;            // Nombre del cliente
  email?: string;                  // Email para contacto
  phone?: string;                  // Teléfono para WhatsApp
  equipment: InstalledEquipmentItem;  // Datos del equipo
  daysUntilMaintenance: number;    // Días hasta mantenimiento (negativo si vencido)
  isOverdue: boolean;              // true si está vencido
  statusColor: 'orange' | 'red';   // Color de estado
}
```

### Datos del Hook

```typescript
const { maintenanceList, loading, error } = useMaintenance();
```

**Propiedades:**
- `maintenanceList: MaintenanceRecord[]` - Lista de equipos con mantenimiento pendiente
- `loading: boolean` - Estado de carga
- `error: string | null` - Mensajes de error

### Lógica de Cálculo

1. **Obtener todos los clientes** desde `customers/`
2. **Para cada cliente**, acceder a subcollection `installedEquipments`
3. **Calcular días** hasta `nextMaintenanceDate`:
   ```typescript
   const timeDiff = nextMaintenanceDate - today;
   const daysUntilMaintenance = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
   ```
4. **Filtrar** solo equipos con `daysUntilMaintenance <= 15`
5. **Ordenar** por: Vencidos primero, luego por días ascendentes
6. **Asignar color** basado en `isOverdue`

---

## Componente: MaintenanceView

### Ubicación
`src/views/MaintenanceView.tsx`

### Propiedades Principales

```typescript
interface MaintenanceViewProps {} // Sin props - se conecta directamente al hook
```

### Estados Visuales

#### 1. Cargando
```
        ⏰
      Cargando mantenimientos...
```

#### 2. Sin Datos
```
        ⏰
  No hay mantenimientos próximos
     Todos los equipos están al día
```

#### 3. Con Datos
- DetailsList con items
- Footer con leyenda de colores
- Conteos de vencidos y próximos

### Campos de Columnas

**Columna: Cliente**
- Campo: `customerName`
- Ancho: 200-250px
- Resizable: Sí

**Columna: Equipo**
- Campo: `equipment.productName`
- Ancho: 200-250px
- Resizable: Sí

**Columna: Próximo Mantenimiento**
- Formato: `toLocaleDateString('es-MX')`
- Ejemplo: "6 de enero de 2026"
- Color: Dinámico (naranja/rojo)

**Columna: Estado**
- Vencido: "Vencido (-3 días)" en rojo
- Próximo: "En 7 días" en naranja
- Incluye icono (AlertCircle/Clock)

**Columna: Contactar**
- Email button: Si existe `email`
- WhatsApp button: Si existe `phone`
- Hover effects suaves

### Estilos Sobrios

```typescript
const SOFT_ORANGE = '#FFA500';  // Naranja suave
const SOFT_RED = '#FF6B6B';     // Rojo suave
```

**Colores usados en:**
- Texto de fechas
- Iconos de estado
- Leyenda del footer

---

## Integración en App

### En App.tsx

```typescript
// Import
import { MaintenanceView } from '@/views';

// State Type
const [currentView, setCurrentView] = useState<
  'inventory' | 'clients' | 'quotes' | 'maintenance'
>('inventory');

// Render
{currentView === 'maintenance' && <MaintenanceView />}
```

### En NavBar.tsx

```typescript
// Type Update
interface NavBarProps {
  currentView: 'inventory' | 'clients' | 'quotes' | 'maintenance';
  onViewChange: (view: 'inventory' | 'clients' | 'quotes' | 'maintenance') => void;
}

// Botón agregado
<button onClick={() => onViewChange('maintenance')}>
  Mantenimiento
</button>
```

### En Exports

**src/views/index.ts:**
```typescript
export { default as MaintenanceView } from './MaintenanceView';
```

**src/hooks/index.ts:**
```typescript
export { useMaintenance } from './useMaintenance';
```

---

## Estructura de Datos Firestore

### Colecciones Utilizadas

```
customers/
├── {customerId}/
│   ├── name: string
│   ├── email: string
│   ├── phone: string
│   └── installedEquipments/
│       └── {productId}/
│           ├── productId: string
│           ├── productName: string
│           ├── installationDate: Timestamp
│           ├── nextMaintenanceDate: Timestamp  ← USADA PARA FILTRO
│           ├── quantity: number
│           └── createdAt: Timestamp
```

### Campos Críticos

- `customers.email` - Para botón de email
- `customers.phone` - Para botón de WhatsApp
- `installedEquipments.nextMaintenanceDate` - Para cálculo de dias

---

## Flujo de Datos

```
MaintenanceView Component
│
├─ useMaintenance Hook
│  │
│  ├─ Fetch: customers/ (getDocs)
│  │  │
│  │  ├─ Para cada cliente:
│  │  │  │
│  │  │  └─ Fetch: customers/{id}/installedEquipments/
│  │  │     │
│  │  │     ├─ Calcular días (nextMaintenanceDate - hoy)
│  │  │     ├─ Filtrar: daysUntilMaintenance <= 15
│  │  │     └─ Asignar color (orange/red)
│  │  │
│  │  └─ Ordenar por: isOverdue DESC, daysUntilMaintenance ASC
│  │
│  └─ Retornar: maintenanceList[]
│
├─ DetailsList
│  └─ Renderizar columnas con datos
│
└─ Footer
   └─ Leyenda y conteos
```

---

## Casos de Uso

### Caso 1: Equipo Vencido
```
Cliente: Acme Corp
Equipo: Cerradura Digital
Próximo: 20 de diciembre de 2025  (texto en ROJO)
Estado: Vencido (-17 días)         (icono AlertCircle en ROJO)
Botones: Email, WhatsApp
```

### Caso 2: Equipo Próximo
```
Cliente: TechCorp
Equipo: Vidrio Templado
Próximo: 13 de enero de 2026       (texto en NARANJA)
Estado: En 7 días                  (icono Clock en NARANJA)
Botones: Email, WhatsApp
```

### Caso 3: Múltiples Equipos del Mismo Cliente
```
Cliente: MegaStore
├─ Equipo 1: Puerta Inteligente (Vencido - ROJO)
├─ Equipo 2: Cerradura (En 3 días - NARANJA)
└─ Equipo 3: Cámara (En 12 días - NARANJA)
```

---

## Funcionalidad: Botones de Contacto

### Email
```typescript
onClick={() => window.location.href = `mailto:${email}`}
```
- Abre el cliente de correo del sistema
- Sin contexto previo
- Inmediato

### WhatsApp
```typescript
const message = `Hola ${customerName}, es momento de realizar 
el mantenimiento del equipo ${equipment.productName}. 
¿Podemos agendar una cita?`;
const encoded = encodeURIComponent(message);
const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encoded}`;
window.open(whatsappUrl, '_blank');
```

**Procesos:**
1. Construir mensaje personalizado
2. URL-encodear mensaje
3. Remover caracteres especiales del teléfono
4. Abrir en nueva ventana
5. WhatsApp Web o App maneja el rest

**Requisitos:**
- Número en formato internacional (ej: +56912345678)
- Usuario debe tener WhatsApp Web o App instalada

---

## Estilos Aplicados

### Tabla (DetailsList)
```css
.ms-List-row {
  border-bottom: 1px solid #e5e7eb;
}

.ms-List-row:hover {
  background-color: #f9fafb;
}
```

### Botones de Contacto
```css
button {
  padding: 8px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

button:hover {
  background-color: #f3f4f6;
}
```

### Footer
```css
background: #f9fafb;
border-top: 1px solid #e5e7eb;
padding: 16px;
```

### Colores de Estado
```
Vencido:    #FF6B6B (rojo suave)
Próximo:    #FFA500 (naranja suave)
Texto gray: #6B7280
```

---

## Manejo de Errores

### Error en Carga de Datos
```
┌────────────────────────────┐
│ ❌ Error Message           │
│    [Mensaje específico]    │
└────────────────────────────┘
```

Tipos de errores capturados:
- Error al conectarse a Firestore
- Colección no encontrada
- Permisos insuficientes
- Datos malformados

---

## Performance

### Rendimiento Esperado

**Carga Inicial:**
- 10-50 clientes: <500ms
- 50-100 clientes: <1s
- 100+ clientes: <2s

**Dependencias:**
- Velocidad de conexión
- Número de clientes
- Número de equipos por cliente
- Latencia de red a Firestore

### Optimizaciones

1. **Carga Paralela:** Todas las sub-colecciones se cargan en paralelo
2. **Cálculos Locales:** Los días se calculan en el cliente (sin servidor)
3. **Ordenamiento:** Solo una pasada de ordenamiento
4. **Render:** DetailsList es eficiente con listas grandes

---

## Pruebas Recomendadas

### Test 1: Filtrado Correcto
```
Equipo A: nextMaintenance = hoy + 5 días    ✓ Incluir
Equipo B: nextMaintenance = hoy + 15 días   ✓ Incluir
Equipo C: nextMaintenance = hoy + 16 días   ✗ Excluir
Equipo D: nextMaintenance = hoy - 3 días    ✓ Incluir (vencido)
```

### Test 2: Colores
```
Vencidos:   Mostrar en rojo (#FF6B6B)        ✓
Próximos:   Mostrar en naranja (#FFA500)     ✓
```

### Test 3: Contacto
```
Email:      Abre cliente de correo           ✓
WhatsApp:   Abre con mensaje pre-llenado     ✓
```

### Test 4: Ordenamiento
```
Orden esperado:
1. Todos los vencidos (de más viejo a más reciente)
2. Todos los próximos (de más cercano a más lejano)
```

---

## Información de Build

```
TypeScript: 0 errores (strict mode habilitado)
Vite: 2,793 modules transformed
JS Bundle: 1,068.73 kB (316.77 kB gzipped)
Tiempo: 6.24 segundos
Estado: PRODUCTION READY
```

---

## Resumen de Implementación

✅ **Completado:**
- Hook useMaintenance con lógica de filtrado
- Componente MaintenanceView con DetailsList
- Código de colores (naranja/rojo)
- Botones de contacto (email/WhatsApp)
- Integración en navegación
- Exports actualizados
- Build exitoso (0 errores)

**Status:** Listo para producción

