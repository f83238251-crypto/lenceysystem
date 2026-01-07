# ClientsView - Documentación

## Descripción General

`ClientsView` es la vista principal para gestionar clientes e instalaciones de aires acondicionados. Proporciona una interfaz completa para:
- Ver lista de clientes en una tabla (DetailsList)
- Crear nuevos clientes
- Editar clientes existentes
- Eliminar clientes
- Ver detalles de equipos instalados por cliente

## Ubicación

```
src/views/ClientsView.tsx
```

## Componentes Utilizados

### Fluent UI Components
- **DetailsList**: Tabla de clientes con información completa
- **Panel**: Panel lateral para formularios (crear/editar)
- **PanelType.medium**: Tamaño del panel lateral
- **TextField**: Campos de entrada para datos
- **PrimaryButton / DefaultButton**: Botones de acción
- **Separator**: Divisor visual
- **CommandBar**: Barra de herramientas

### Librerías Externas
- **lucide-react**: Iconos (Trash2, MapPin, Phone, Mail)

## Interfaz

### Props
No recibe props, se integra directamente en App.tsx

### Estados Internos
```typescript
const [isPanelOpen, setIsPanelOpen] = useState(false);           // Panel formulario abierto
const [editingCustomer, setEditingCustomer] = useState<Customer>(); // Cliente en edición
const [selectedCustomerForDetails, setSelectedCustomerForDetails] = useState<Customer>();
const [isDetailsOpen, setIsDetailsOpen] = useState(false);       // Panel detalles abierto

const [formData, setFormData] = useState({
  companyName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
});
```

## Funcionalidades

### 1. Tabla de Clientes

**Columnas:**
- **Empresa**: Nombre de la empresa (gris oscuro #1F2937)
- **Contacto**: Nombre del contacto principal
- **Teléfono**: Número de teléfono
- **Correo**: Email del cliente
- **Ubicación**: Ciudad del cliente
- **Equipos**: Número de equipos instalados (clickeable, azul #005A9E)
- **Acciones**: Botones de editar y eliminar

**Estilos:**
- Fondo blanco (#FFFFFF)
- Encabezados gris (#F9F9F9)
- Texto gris oscuro (#1F2937) para datos
- Bordes gris claro (#E5E7EB)
- Sin emojis

### 2. Formulario (Panel Lateral)

**Campos Requeridos:**
- Nombre de Empresa (required)
- Teléfono (required)
- Correo Electrónico (required)

**Campos Opcionales:**
- Calle
- Ciudad
- Estado
- Código Postal

**Funcionalidad:**
- Se abre en panel lateral (tamaño medium)
- Permite crear nuevos clientes
- Permite editar clientes existentes
- Valida campos requeridos antes de guardar
- Genera RFC automático en formato simplificado

**Botones:**
- Cancelar: Cierra el panel sin guardar
- Agregar/Actualizar: Guarda el cliente

### 3. Detalles de Equipos Instalados

**Panel Lateral Secundario:**
- Muestra información del cliente (teléfono, email, dirección)
- Lista todos los equipos instalados
- Para cada equipo muestra:
  - Nombre del producto
  - Cantidad
  - Número de serie
  - Fecha de instalación
  - Próxima fecha de mantenimiento
  - Notas adicionales

**Cuando no hay equipos:**
- Muestra mensaje: "No hay equipos instalados en este cliente"

## Hooks Utilizados

```typescript
const {
  customers,        // Array de clientes
  loading,         // Estado de carga
  error,           // Mensajes de error
  addCustomer,     // Crear cliente
  updateCustomer,  // Actualizar cliente
  deleteCustomer,  // Eliminar cliente
} = useCustomers();
```

## Colores Utilizados

| Elemento | Color | Código |
|----------|-------|--------|
| Fondo | Blanco | #FFFFFF |
| Texto principal | Gris oscuro | #1F2937 |
| Texto secundario | Gris | #6B7280 |
| Bordes | Gris claro | #E5E7EB |
| Encabezados | Gris muy claro | #F9F9F9 |
| Enlaces/Acciones | Azul | #005A9E |
| Fondo botones | Azul claro | #EFF6FF |
| Eliminar | Rojo | #DC2626 |
| Fondo rojo | Rojo muy claro | #FEE2E2 |

## Ejemplo de Uso

La vista se integra automáticamente en App.tsx:

```typescript
import { ClientsView } from '@/views';

// En App.tsx
const [currentView, setCurrentView] = useState('clients');

return (
  <div>
    {currentView === 'clients' && <ClientsView />}
  </div>
);
```

## Integración con customersService

ClientsView utiliza el hook `useCustomers` que a su vez utiliza `customersService`:

```typescript
// Obtener todos los clientes (automático al montar)
const { customers } = useCustomers();

// Crear nuevo cliente
await addCustomer({
  companyName: string,
  rfc: string,
  installationAddress: {...},
  primaryContacts: [{name, email, phone, role}],
  installedEquipments: []
});

// Actualizar cliente
await updateCustomer(customerId, {
  companyName?: string,
  installationAddress?: {...},
  primaryContacts?: [...]
});

// Eliminar cliente
await deleteCustomer(customerId);
```

## Flujo de Interacción

### Agregar Cliente
1. Usuario hace click en "Agregar Cliente"
2. Se abre panel lateral con formulario vacío
3. Usuario completa formulario
4. Usuario hace click en "Agregar"
5. Se valida campos requeridos
6. Se genera RFC automático
7. Se guarda en Firestore
8. Se cierra panel y se recarga lista

### Editar Cliente
1. Usuario hace click en "Editar"
2. Se abre panel lateral con datos del cliente
3. Usuario modifica campos
4. Usuario hace click en "Actualizar"
5. Se valida campos
6. Se actualiza en Firestore
7. Se cierra panel y se recarga lista

### Ver Equipos
1. Usuario hace click en número de equipos (columna Equipos)
2. Se abre panel lateral con detalles
3. Se muestra información del cliente
4. Se lista todos los equipos instalados
5. Usuario puede cerrar panel

### Eliminar Cliente
1. Usuario hace click en ícono Trash
2. Se pide confirmación
3. Si confirma, se elimina de Firestore
4. Se recarga lista de clientes

## Estructura de Datos

### Customer (Firestore)
```typescript
{
  id: string,
  companyName: string,
  rfc: string,
  installationAddress: {
    street: string,
    city: string,
    state: string,
    zipCode: string,
    country: string,
    geoLocation?: {latitude, longitude, address}
  },
  primaryContacts: [{
    name: string,
    email: string,
    phone: string,
    role?: string
  }],
  installedEquipments: [{
    productId: string,
    productName: string,
    installationDate: Date,
    quantity: number,
    serialNumber?: string,
    lastMaintenanceDate?: Date,
    nextMaintenanceDate?: Date,
    notes?: string
  }],
  status?: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO',
  createdAt: Date,
  updatedAt: Date
}
```

## Validaciones

1. **Campos Requeridos:**
   - companyName (no puede estar vacío)
   - phone (no puede estar vacío)
   - email (no puede estar vacío)

2. **Formato:**
   - email: Validación HTML5 type="email"
   - phone: Validación HTML5 type="tel"

3. **RFC:**
   - Se genera automáticamente si no existe
   - Formato: 3 letras iniciales + 9 caracteres aleatorios

## Mensajes de Usuario

| Acción | Mensaje |
|--------|---------|
| Cargando | "Cargando clientes..." |
| Sin datos | "No hay clientes registrados" |
| Error general | Muestra en alert |
| Confirmación eliminar | "¿Eliminar cliente {nombre}?" |
| Campos vacíos | "Por favor completa los campos requeridos" |

## Responsive Design

- DetailsList se ajusta automáticamente al tamaño
- Panel lateral es responsive (PanelType.medium)
- Tabla con minWidth/maxWidth en cada columna
- Acciones se disponen en fila con flex gap

## Performance

- Usa Selection de Fluent UI (no aplica selección múltiple aquí)
- Carga automática de clientes al montar hook
- Actualización automática después de crear/editar/eliminar
- Re-renders optimizados con React.FC

## Accesibilidad

- Botones con títulos (title)
- Labels en formularios
- Iconos con aria-labels en CommandBar
- Estructura semántica correcta

## Extensiones Futuras

1. **Búsqueda y Filtrado:**
   - Búsqueda por nombre de empresa
   - Filtro por ubicación
   - Filtro por fecha de creación

2. **Mapa de Ubicaciones:**
   - Mostrar ubicaciones en mapa
   - Usar geolocalización

3. **Importación/Exportación:**
   - Exportar a CSV
   - Importar datos en lote

4. **Reportes:**
   - Reporte de equipos instalados
   - Historial de mantenimiento

5. **Integración:**
   - Vincular con cotizaciones
   - Seguimiento de pedidos

## Testing

Para probar la vista:

1. Navegar a la sección "Clientes" desde la barra superior
2. Hacer click en "Agregar Cliente"
3. Completar formulario
4. Hacer click en "Agregar"
5. Verificar que aparece en la lista
6. Hacer click en número de equipos para ver detalles
7. Hacer click en "Editar" para modificar
8. Hacer click en ícono delete para eliminar

## Troubleshooting

### "No hay clientes registrados"
- Es normal si es la primera vez
- Usar "Agregar Cliente" para crear el primero
- O ejecutar `seedCustomersData()` para cargar datos de ejemplo

### Formulario no guarda
- Verificar que todos los campos requeridos están completos
- Revisar la consola del navegador para errores
- Verificar conexión a Firestore

### Equipos no se muestran
- Los clientes de ejemplo incluyen equipos
- Para agregar equipos, necesitas usar `customersService.addInstalledEquipment()`

## Archivos Relacionados

- [src/hooks/useCustomers.ts](src/hooks/useCustomers.ts) - Hook principal
- [src/firebase/customersService.ts](src/firebase/customersService.ts) - Servicio
- [src/components/NavBar.tsx](src/components/NavBar.tsx) - Barra de navegación
- [CUSTOMERS_COLLECTION_GUIDE.md](CUSTOMERS_COLLECTION_GUIDE.md) - Guía de customers

---

**Estado:** Completado y funcional  
**Última actualización:** 6 de enero de 2026
