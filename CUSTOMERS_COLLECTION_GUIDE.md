# Colección Customers - Documentación

## Descripción General

La colección `customers` en Firebase Firestore almacena información de clientes/empresas que utilizan equipos de la compañía. Incluye datos de contacto, dirección de instalación con geolocalización opcional, y un registro de equipos instalados.

## Estructura de Datos

### Interfaz `Customer`

```typescript
interface Customer {
  id?: string;
  companyName: string;                 // Nombre de la empresa
  rfc: string;                         // RFC/Tax ID (unique)
  installationAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    geoLocation?: GeoLocation;
  };
  primaryContacts: ContactInfo[];      // Array de contactos principales
  installedEquipments: InstalledEquipment[];  // Array de equipos instalados
  status?: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO';
  createdAt?: Date;
  updatedAt?: Date;
}
```

### Interfaz `ContactInfo`

```typescript
interface ContactInfo {
  name: string;        // Nombre completo del contacto
  email: string;       // Email del contacto
  phone: string;       // Teléfono del contacto
  role?: string;       // Rol/Puesto en la empresa (Ej: "Gerente de Operaciones")
}
```

### Interfaz `InstalledEquipment`

```typescript
interface InstalledEquipment {
  productId: string;              // ID del producto en la colección products
  productName: string;            // Nombre del producto
  installationDate: Date;         // Fecha de instalación
  quantity: number;               // Cantidad instalada
  serialNumber?: string;          // Número de serie
  lastMaintenanceDate?: Date;     // Última fecha de mantenimiento
  nextMaintenanceDate?: Date;     // Próxima fecha de mantenimiento
  notes?: string;                 // Notas adicionales
}
```

### Interfaz `GeoLocation`

```typescript
interface GeoLocation {
  latitude: number;       // Latitud
  longitude: number;      // Longitud
  address?: string;       // Descripción adicional de ubicación
}
```

## Servicio: `customersService`

El servicio `customersService` proporciona métodos CRUD y de búsqueda para gestionar clientes:

### Métodos Disponibles

#### 1. `getAllCustomers(): Promise<Customer[]>`
Obtiene todos los clientes de la base de datos.

```typescript
const allCustomers = await customersService.getAllCustomers();
```

#### 2. `getCustomerById(id: string): Promise<Customer | null>`
Obtiene un cliente específico por su ID.

```typescript
const customer = await customersService.getCustomerById('customer_id');
```

#### 3. `getCustomersByStatus(status: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO'): Promise<Customer[]>`
Obtiene clientes filtrados por estado.

```typescript
const activeCustomers = await customersService.getCustomersByStatus('ACTIVO');
```

#### 4. `searchCustomerByRFC(rfc: string): Promise<Customer | null>`
Busca un cliente por su RFC (case-insensitive, se almacena en mayúsculas).

```typescript
const customer = await customersService.searchCustomerByRFC('MIX970115ABC');
```

#### 5. `createCustomer(customerData): Promise<string>`
Crea un nuevo cliente. Retorna el ID del cliente creado.
- Valida que el RFC no exista previamente
- RFC se almacena en mayúsculas automáticamente
- Status por defecto: 'ACTIVO'

```typescript
const customerId = await customersService.createCustomer({
  companyName: 'Mi Empresa S.A.',
  rfc: 'MIE950315XYZ',
  installationAddress: {
    street: 'Calle Principal 100',
    city: 'Monterrey',
    state: 'Nuevo León',
    zipCode: '64000',
    country: 'México',
    geoLocation: {
      latitude: 25.6866,
      longitude: -100.3161
    }
  },
  primaryContacts: [
    {
      name: 'Juan Pérez',
      email: 'juan@miempresa.com',
      phone: '+52 81 1234 5678',
      role: 'Gerente General'
    }
  ],
  installedEquipments: []
});
```

#### 6. `updateCustomer(id, customerData): Promise<void>`
Actualiza un cliente existente.

```typescript
await customersService.updateCustomer('customer_id', {
  status: 'INACTIVO',
  primaryContacts: [
    // ... nuevos contactos
  ]
});
```

#### 7. `addInstalledEquipment(customerId, equipment): Promise<void>`
Agrega un equipo instalado a un cliente.

```typescript
await customersService.addInstalledEquipment('customer_id', {
  productId: 'prod_001',
  productName: 'Compresor Industrial 50HP',
  installationDate: new Date(),
  quantity: 2,
  serialNumber: 'COMP-50HP-001'
});
```

#### 8. `removeInstalledEquipment(customerId, productId): Promise<void>`
Elimina un equipo instalado de un cliente.

```typescript
await customersService.removeInstalledEquipment('customer_id', 'prod_001');
```

#### 9. `updateInstalledEquipment(customerId, productId, equipmentData): Promise<void>`
Actualiza información de un equipo instalado.

```typescript
await customersService.updateInstalledEquipment('customer_id', 'prod_001', {
  lastMaintenanceDate: new Date(),
  nextMaintenanceDate: new Date('2025-03-10'),
  notes: 'Mantenimiento completado exitosamente'
});
```

#### 10. `deleteCustomer(id): Promise<void>`
Elimina un cliente de la base de datos.

```typescript
await customersService.deleteCustomer('customer_id');
```

#### 11. `deleteAllCustomers(): Promise<void>`
Elimina todos los clientes (usar con cuidado).

```typescript
await customersService.deleteAllCustomers();
```

## Hook: `useCustomers`

El hook `useCustomers` proporciona una interfaz React para trabajar con clientes:

### Propiedades

```typescript
const {
  customers,                    // Array de clientes cargados
  loading,                      // Booleano de estado de carga
  error,                        // Mensajes de error
  fetchAllCustomers,            // Función para recargar todos
  fetchCustomerById,            // Función para obtener por ID
  fetchCustomersByStatus,       // Función para filtrar por estado
  searchByRFC,                  // Función para buscar por RFC
  addCustomer,                  // Función para crear cliente
  updateCustomer,               // Función para actualizar cliente
  deleteCustomer,               // Función para eliminar cliente
} = useCustomers();
```

### Ejemplo de Uso en Componente

```typescript
import { useCustomers } from '@/hooks';

export const CustomersView: React.FC = () => {
  const { customers, loading, error, addCustomer, deleteCustomer } = useCustomers();

  const handleAddCustomer = async () => {
    try {
      const customerId = await addCustomer({
        companyName: 'Nueva Empresa',
        rfc: 'NEX950315ABC',
        // ... resto de datos
      });
      console.log('Cliente creado:', customerId);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      {loading && <p>Cargando...</p>}
      {error && <p>Error: {error}</p>}
      {customers.map(customer => (
        <div key={customer.id}>
          <h3>{customer.companyName}</h3>
          <p>RFC: {customer.rfc}</p>
          <button onClick={() => deleteCustomer(customer.id!)}>Eliminar</button>
        </div>
      ))}
    </div>
  );
};
```

## Seed Data

Se incluyen datos de ejemplo en `customersSeedData.ts`. Para inicializar los datos:

```typescript
import { seedCustomersData } from '@/firebase';

// En tu componente o app initialization
await seedCustomersData();
```

El script de seeding:
- Verifica si ya existen clientes
- Crea 3 clientes de ejemplo
- Incluye contactos e equipos instalados

## Consideraciones de Seguridad

### Firestore Rules Recomendadas

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /customers/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.token.role == 'admin';
      allow update: if request.auth != null && request.auth.token.role == 'admin';
      allow delete: if request.auth != null && request.auth.token.role == 'admin';
    }
  }
}
```

## Índices Recomendados en Firestore

Para optimizar las búsquedas, crea estos índices:

1. **Búsqueda por RFC**
   - Campo: `rfc` (Ascending)
   - Colección: `customers`

2. **Filtrado por Estado**
   - Campo: `status` (Ascending)
   - Colección: `customers`

3. **Ordenamiento por Fecha de Creación**
   - Campo: `createdAt` (Descending)
   - Colección: `customers`

## Validaciones

El servicio implementa las siguientes validaciones:

- **RFC Único**: No permite duplicados (case-insensitive)
- **RFC Mayúsculas**: Se almacena automáticamente en mayúsculas
- **Existencia**: Valida que clientes existan antes de actualizar equipos
- **Timestamps**: Maneja automáticamente fechas de creación y actualización

## Casos de Uso Comunes

### 1. Crear un nuevo cliente con equipos

```typescript
const customerId = await customersService.createCustomer({
  companyName: 'Fábrica ABC',
  rfc: 'FAB950315XYZ',
  installationAddress: {
    street: 'Av. Industrial 500',
    city: 'Guadalajara',
    state: 'Jalisco',
    zipCode: '44100',
    country: 'México',
    geoLocation: {
      latitude: 20.6595,
      longitude: -103.2494
    }
  },
  primaryContacts: [
    {
      name: 'Pedro García',
      email: 'pedro@fabrica.com',
      phone: '+52 33 1234 5678',
      role: 'Supervisor'
    }
  ],
  installedEquipments: [
    {
      productId: 'prod_001',
      productName: 'Tornos CNC',
      installationDate: new Date('2024-01-15'),
      quantity: 3,
      serialNumber: 'CNC-001'
    }
  ]
});
```

### 2. Programar mantenimiento

```typescript
await customersService.updateInstalledEquipment(
  customerId,
  'prod_001',
  {
    lastMaintenanceDate: new Date(),
    nextMaintenanceDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 días
  }
);
```

### 3. Cambiar estado de cliente

```typescript
await customersService.updateCustomer(customerId, {
  status: 'SUSPENDIDO'
});
```
