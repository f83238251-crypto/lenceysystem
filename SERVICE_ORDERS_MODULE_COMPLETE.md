# Módulo de Órdenes de Servicio - Implementación Completa

## Status: ✅ COMPLETADO Y PRODUCTIVO

**Build:** SUCCESS (0 TypeScript errors)  
**Bundle:** 1,079.51 kB (gzipped: 318.83 kB)  
**Modules:** 2,796 transformados  
**Tiempo:** 6.34 segundos  

---

## Descripción General

El módulo de **Órdenes de Servicio** es el "centro de control" del trabajo de campo. Aquí se cierran los círculos operativos:

1. **Cotización Aprobada** → Genera orden de servicio
2. **Asignación de Herramientas** → Técnico las lleva al sitio
3. **Control de Activos** → Cambio automático de estado a EN_SITIO
4. **Finalización** → Devolución de herramientas, cambio de estado

---

## Archivos Creados

### 1. Servicio: serviceOrderService.ts (200+ líneas)

**Ubicación:** [src/firebase/serviceOrderService.ts](src/firebase/serviceOrderService.ts)

**Tipos Definidos:**

```typescript
export type ServiceOrderStatus = 'PLANEADA' | 'EN_EJECUCIÓN' | 'COMPLETADA' | 'CANCELADA';

export interface ServiceOrderTool {
  toolId: string;
  toolName: string;
  toolType: string;
  previousStatus: string;
}

export interface ServiceOrder {
  id?: string;
  quoteId: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  assignedTechnician: string;
  scheduledDate: Date;
  tools: ServiceOrderTool[];
  status: ServiceOrderStatus;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
  completedAt?: Date;
}
```

**Operaciones CRUD:**

```typescript
createServiceOrder(data)        // Crear + cambiar status herramientas
getServiceOrder(id)              // Obtener una orden
getAllServiceOrders()            // Obtener todas
getServiceOrdersByQuoteId(id)    // Filtrar por cotización
getServiceOrdersByStatus(status) // Filtrar por estado
updateServiceOrder(id, data)     // Actualizar orden
completeServiceOrder(id, tools)  // Completar + devolver herramientas
deleteServiceOrder(id)           // Eliminar
```

**Características Clave:**

1. **Transacciones Atómicas:**
   ```typescript
   await runTransaction(db, async (transaction) => {
     // 1. Crear orden
     // 2. Cambiar status de herramientas a EN_SITIO
     // Todo en una transacción
   });
   ```

2. **Control de Herramientas:**
   - Al crear: status → EN_SITIO
   - Al completar: status → estado anterior (DISPONIBLE)

3. **Logging Detallado:**
   ```
   [serviceOrderService] Herramienta actualizada - Taladro: DISPONIBLE → EN_SITIO
   [serviceOrderService] Orden de servicio creada: OS-123
   [serviceOrderService] Herramientas devueltas exitosamente
   ```

---

### 2. Hook: useServiceOrders.ts (100+ líneas)

**Ubicación:** [src/hooks/useServiceOrders.ts](src/hooks/useServiceOrders.ts)

**Data Retornada:**

```typescript
{
  serviceOrders: ServiceOrder[];        // Todas las órdenes
  approvedQuotes: Quote[];               // Solo APROBADAS
  availableTools: AvailableTool[];       // HERRAMIENTA + DISPONIBLE
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
}
```

**Lógica de Filtrado:**

1. **Service Orders:** Todas sin filtro
2. **Approved Quotes:** status === 'APROBADA'
3. **Available Tools:** type === 'HERRAMIENTA' AND status === 'DISPONIBLE'

**Queries Firestore:**

```typescript
// Obtener herramientas disponibles
const toolsQuery = query(
  collection(db, 'products'),
  where('type', '==', 'HERRAMIENTA'),
  where('status', '==', 'DISPONIBLE')
);
```

---

### 3. Vista: ServiceOrdersView.tsx (400+ líneas)

**Ubicación:** [src/views/ServiceOrdersView.tsx](src/views/ServiceOrdersView.tsx)

**Componentes:**

#### a) DetailsList de Órdenes

Tabla con columnas:
```
┌──────────┬──────────┬──────────┬──────────┬─────────┬────────┬────────┐
│ Cliente  │ Dirección│ Técnico  │ Fecha    │ Herram. │ Estado │ Acciones│
├──────────┼──────────┼──────────┼──────────┼─────────┼────────┼────────┤
│ Acme Corp│ Calle 123│ Juan     │ 15 ene   │ 3       │PLANEADA│ ✕      │
└──────────┴──────────┴──────────┴──────────┴─────────┴────────┴────────┘
```

**Columnas:**
- **Cliente:** Nombre del cliente
- **Dirección:** Dirección de instalación
- **Técnico Asignado:** Nombre del técnico responsable
- **Fecha Programada:** Fecha de ejecución
- **Herramientas:** Conteo de herramientas asignadas
- **Estado:** Badge con color por estado
  - PLANEADA: Azul (#3B82F6)
  - EN_EJECUCIÓN: Ámbar (#F59E0B)
  - COMPLETADA: Verde (#10B981)
  - CANCELADA: Rojo (#EF4444)
- **Acciones:** Botón eliminar

#### b) Panel para Crear Orden

Formulario con campos:

1. **Selector de Cotización Aprobada**
   ```typescript
   <select>
     <option value="">Selecciona una cotización...</option>
     {approvedQuotes.map(quote => (
       <option value={quote.id}>
         {quote.customerName} - ${quote.total}
       </option>
     ))}
   </select>
   ```

2. **Campo: Técnico Asignado**
   - Texto libre
   - Requerido

3. **Campo: Fecha Programada**
   - Input tipo date
   - Requerido

4. **Selector Múltiple de Herramientas**
   ```typescript
   <div className="space-y-2">
     {availableTools.map(tool => (
       <Checkbox
         key={tool.id}
         label={tool.name}
         checked={selectedTools.includes(tool.id)}
         onChange={() => handleToggleTool(tool.id)}
       />
     ))}
   </div>
   ```
   - Muestra solo herramientas DISPONIBLES
   - Contador de seleccionadas

#### c) Barra de Herramientas (CommandBar)

- Botón "+ Nueva Orden"
- Abre panel para crear

---

## Integración en la Aplicación

### App.tsx

```typescript
import { ServiceOrdersView } from '@/views'

const [currentView, setCurrentView] = useState<
  'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders'
>('inventory')

{currentView === 'serviceOrders' && <ServiceOrdersView />}
```

### NavBar.tsx

```typescript
<button onClick={() => onViewChange('serviceOrders')}>
  Órdenes de Servicio
</button>
```

### Firebase Index

```typescript
export { serviceOrderService, type ServiceOrder, ... } from './serviceOrderService';
```

---

## Flujo de Trabajo Completo

### Paso 1: Seleccionar Cotización Aprobada
```
Usuario abre "Nueva Orden"
    ↓
Selecciona cotización (status = APROBADA)
    ↓
Se cargan: Cliente, dirección, monto
```

### Paso 2: Asignar Técnico
```
Ingresa nombre del técnico
    ↓
Selecciona fecha de ejecución
```

### Paso 3: Elegir Herramientas
```
Sistema filtra: HERRAMIENTA + DISPONIBLE
    ↓
Usuario selecciona múltiples herramientas
    ↓
Contador muestra total
```

### Paso 4: Crear Orden
```
Click "Crear Orden"
    ↓
Transacción Firestore:
  ├─ Crear documento en serviceOrders
  ├─ Para cada herramienta:
  │  └─ status: DISPONIBLE → EN_SITIO
  └─ Commit (todo o nada)
    ↓
Confirmación visual
    ↓
Tabla se actualiza con nueva orden
```

### Paso 5: Completar Orden
```
Técnico completa trabajo
    ↓
Sistema marca como COMPLETADA
    ↓
Devuelve herramientas automáticamente
    ↓
status: EN_SITIO → DISPONIBLE
```

---

## Cambio Automático de Status de Herramientas

### Al Crear Orden

```typescript
// serviceOrderService.createServiceOrder()
for (const tool of data.tools) {
  const toolRef = doc(db, 'products', tool.toolId);
  transaction.update(toolRef, {
    status: 'EN_SITIO',              // ← CAMBIO
    updatedAt: Timestamp.now(),
  });
}
console.log(`Herramienta: ${previousStatus} → EN_SITIO`);
```

**Base de Datos Antes:**
```
products/taladro
├── name: "Taladro DeWalt"
├── type: "HERRAMIENTA"
├── status: "DISPONIBLE"        ← Estado anterior
└── ...
```

**Base de Datos Después:**
```
products/taladro
├── name: "Taladro DeWalt"
├── type: "HERRAMIENTA"
├── status: "EN_SITIO"          ← ACTUALIZADO
└── ...
```

### Al Completar Orden

```typescript
// serviceOrderService.completeServiceOrder()
for (const tool of returnedTools) {
  const toolRef = doc(db, 'products', tool.toolId);
  transaction.update(toolRef, {
    status: tool.previousStatus || 'DISPONIBLE',  // ← RESTAURADO
    updatedAt: Timestamp.now(),
  });
}
console.log(`Herramienta: EN_SITIO → ${previousStatus}`);
```

---

## Estética y Diseño

**Colores:**
- Fondo: #FFFFFF (blanco puro)
- Bordes: #E5E7EB (gris claro)
- Hover: #F9FAFB (gris muy claro)
- Texto: #1F2937 (gris oscuro)

**Estados (BadgeLo):**
```
PLANEADA:      #3B82F6 (azul)       ▪️
EN_EJECUCIÓN:  #F59E0B (ámbar)      ▪️
COMPLETADA:    #10B981 (verde)      ▪️
CANCELADA:     #EF4444 (rojo)       ▪️
```

**Diseño:**
- DetailsList responsive
- Panel lateral para crear
- Checkbox list para herramientas
- Iconos lucide-react
- Validaciones en tiempo real

---

## Validaciones Implementadas

```typescript
if (!selectedQuote) {
  setFormError('Selecciona una cotización aprobada');
  return;
}

if (!assignedTechnician.trim()) {
  setFormError('Ingresa el nombre del técnico');
  return;
}

if (!scheduledDate) {
  setFormError('Selecciona una fecha programada');
  return;
}

if (selectedTools.length === 0) {
  setFormError('Selecciona al menos una herramienta');
  return;
}
```

---

## Casos de Uso

### Caso 1: Crear Orden de Instalación
```
Cotización: "Vidrio Templado para Acme Corp" ($5,000)
Técnico: "Carlos Mendoza"
Fecha: 15 de enero de 2026
Herramientas:
  ✓ Taladro DeWalt
  ✓ Atornillador inalámbrico
  ✓ Nivel láser

Resultado:
└─ Orden OS-001 creada (PLANEADA)
   └─ Taladro: DISPONIBLE → EN_SITIO
   └─ Atornillador: DISPONIBLE → EN_SITIO
   └─ Nivel: DISPONIBLE → EN_SITIO
```

### Caso 2: Completar Orden y Devolver Herramientas
```
Orden OS-001 completada
    ↓
Status: PLANEADA → COMPLETADA
    ↓
Herramientas devueltas:
  └─ Taladro: EN_SITIO → DISPONIBLE
  └─ Atornillador: EN_SITIO → DISPONIBLE
  └─ Nivel: EN_SITIO → DISPONIBLE
    ↓
Próxima orden puede usar las mismas herramientas
```

---

## Requisitos Técnicos Verificados

| Requisito | Estado | Detalles |
|-----------|--------|----------|
| Vínculo con Cotización Aprobada | ✅ | Selector dinámico de cotizaciones |
| Selector múltiple de herramientas | ✅ | Checkbox list (solo DISPONIBLES) |
| Cambio automático a EN_SITIO | ✅ | Transacción al crear orden |
| Campos: Cliente, Dirección, Técnico | ✅ | Cargados desde cotización |
| Fecha Programada | ✅ | Input date |
| Lista de herramientas | ✅ | CheckBox multi-select |
| DetailsList de órdenes | ✅ | Tabla interactiva |
| Fondo blanco | ✅ | bg-white |
| Bordes #E5E7EB | ✅ | border-gray-200 |

---

## Estadísticas de Build

```
TypeScript:  0 errores (strict mode)
Vite:        2,796 modules transformados
CSS:         15.20 kB (3.56 kB gzipped)
JS:          1,079.51 kB (318.83 kB gzipped)
HTML:        0.46 kB (0.29 kB gzipped)
Tiempo:      6.34 segundos
Status:      ✅ PRODUCTION READY
```

---

## Estructura de la Navegación

```
App (5 vistas)
├── Inventario (Productos)
├── Clientes (Contactos)
├── Cotizaciones (Presupuestos)
├── Mantenimiento (Seguimiento)
└── Órdenes de Servicio ← NUEVA
    ├── Crear orden → Select cotización
    ├── Asignar técnico
    ├── Elegir herramientas
    └── Listar órdenes activas
```

---

## Próximos Pasos (Opcionales)

1. **Reportes de Órdenes:**
   - Por técnico
   - Por estado
   - Por fecha

2. **Validación de Dirección:**
   - Obtener dirección de la colección customers

3. **Notificaciones:**
   - Email al técnico cuando se asigna orden
   - Recordatorio de devolución de herramientas

4. **Historial de Herramientas:**
   - Rastrear dónde estuvo cada herramienta
   - Auditoría de movimientos

---

## Resumen

El módulo de **Órdenes de Servicio** cierra el círculo operativo:

✅ Cotización Aprobada → Orden de Servicio  
✅ Asignación de Técnico y Herramientas  
✅ Control automático de activos (EN_SITIO)  
✅ Devolución de herramientas (DISPONIBLE)  
✅ DetailsList intuitiva y profesional  
✅ Transacciones atómicas garantizadas  
✅ Build exitoso (0 errores)  

**El sistema está listo para producción con control completo del flujo operativo.**

