# Ejemplos Prácticos - Colección Customers

## Ejemplo 1: Crear un Nuevo Cliente

```typescript
import { customersService } from '@/firebase';

async function crearNuevoCliente() {
  try {
    const customerId = await customersService.createCustomer({
      companyName: 'Fábrica Textil Premium S.A.',
      rfc: 'FTP950315XYZ',
      installationAddress: {
        street: 'Avenida Textil Km 5.5',
        city: 'Guadalajara',
        state: 'Jalisco',
        zipCode: '44200',
        country: 'México',
        geoLocation: {
          latitude: 20.6595,
          longitude: -103.2494,
          address: 'Zona Industrial Guadalajara'
        }
      },
      primaryContacts: [
        {
          name: 'Lic. Ana García López',
          email: 'ana.garcia@fabricatextil.com.mx',
          phone: '+52 33 3333 4444',
          role: 'Directora General'
        },
        {
          name: 'Ing. Miguel Rodríguez',
          email: 'miguel.rodriguez@fabricatextil.com.mx',
          phone: '+52 33 3333 5555',
          role: 'Gerente de Operaciones'
        }
      ],
      installedEquipments: [
        {
          productId: 'EQUIPO-001',
          productName: 'Telar Industrial Jacquard',
          installationDate: new Date('2024-01-20'),
          quantity: 2,
          serialNumber: 'JACQUARD-001-2024',
          lastMaintenanceDate: new Date('2024-12-01'),
          nextMaintenanceDate: new Date('2025-03-01'),
          notes: 'Mantenimiento preventivo cada 3 meses'
        }
      ],
      status: 'ACTIVO'
    });

    console.log(`Cliente creado con ID: ${customerId}`);
    return customerId;
  } catch (error) {
    console.error('Error al crear cliente:', error);
  }
}
```

## Ejemplo 2: Usar Hook en Componente

```typescript
import React from 'react';
import { useCustomers } from '@/hooks';

export const CustomersList: React.FC = () => {
  const {
    customers,
    loading,
    error,
    addCustomer,
    updateCustomer,
    deleteCustomer
  } = useCustomers();

  const handleAddCustomer = async () => {
    try {
      await addCustomer({
        companyName: 'Nueva Empresa XYZ',
        rfc: 'NEX990101ABC',
        installationAddress: {
          street: 'Calle Principal 100',
          city: 'México',
          state: 'CDMX',
          zipCode: '06500',
          country: 'México'
        },
        primaryContacts: [
          {
            name: 'Contacto Principal',
            email: 'contacto@empresa.com',
            phone: '+52 55 1234 5678'
          }
        ],
        installedEquipments: []
      });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleStatusChange = async (customerId: string) => {
    try {
      await updateCustomer(customerId, {
        status: 'INACTIVO'
      });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) return <div>Cargando clientes...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <button onClick={handleAddCustomer}>Agregar Cliente</button>
      <table>
        <thead>
          <tr>
            <th>Empresa</th>
            <th>RFC</th>
            <th>Ciudad</th>
            <th>Contactos</th>
            <th>Equipos</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer.id}>
              <td>{customer.companyName}</td>
              <td>{customer.rfc}</td>
              <td>{customer.installationAddress.city}</td>
              <td>{customer.primaryContacts.length}</td>
              <td>{customer.installedEquipments.length}</td>
              <td>
                <button 
                  onClick={() => handleStatusChange(customer.id!)}
                >
                  {customer.status}
                </button>
              </td>
              <td>
                <button onClick={() => deleteCustomer(customer.id!)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

## Ejemplo 3: Buscar por RFC

```typescript
import { customersService } from '@/firebase';

async function buscarClientePorRFC() {
  try {
    // El servicio maneja automáticamente mayúsculas
    const customer = await customersService.searchCustomerByRFC('mix970115abc');
    
    if (customer) {
      console.log('Cliente encontrado:', customer.companyName);
      console.log('Ciudad:', customer.installationAddress.city);
      console.log('Contactos:', customer.primaryContacts);
    } else {
      console.log('Cliente no encontrado');
    }
  } catch (error) {
    console.error('Error en búsqueda:', error);
  }
}
```

## Ejemplo 4: Agregar Equipo a Cliente Existente

```typescript
import { customersService } from '@/firebase';

async function agregarEquipoAlCliente(customerId: string) {
  try {
    await customersService.addInstalledEquipment(customerId, {
      productId: 'PROD-456',
      productName: 'Compresor Industrial 75HP',
      installationDate: new Date(),
      quantity: 1,
      serialNumber: 'COMP-75HP-2024',
      notes: 'Recién instalado - Validar presión después de 24 horas'
    });

    console.log('Equipo agregado exitosamente');
  } catch (error) {
    console.error('Error al agregar equipo:', error);
  }
}
```

## Ejemplo 5: Actualizar Información de Mantenimiento

```typescript
import { customersService } from '@/firebase';

async function programarMantenimiento(
  customerId: string,
  productId: string
) {
  try {
    const ahora = new Date();
    const proximaFecha = new Date(ahora.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 días

    await customersService.updateInstalledEquipment(
      customerId,
      productId,
      {
        lastMaintenanceDate: ahora,
        nextMaintenanceDate: proximaFecha,
        notes: 'Último mantenimiento: Cambio de aceite, filtros y revisión completa'
      }
    );

    console.log('Mantenimiento registrado y próxima fecha programada');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Ejemplo 6: Filtrar Clientes por Estado

```typescript
import { customersService } from '@/firebase';

async function obtenerClientesActivos() {
  try {
    const clientesActivos = await customersService.getCustomersByStatus('ACTIVO');
    console.log(`Se encontraron ${clientesActivos.length} clientes activos`);

    clientesActivos.forEach(cliente => {
      console.log(`- ${cliente.companyName} (${cliente.installedEquipments.length} equipos)`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Ejemplo 7: Obtener Detalles Completos de un Cliente

```typescript
import { customersService } from '@/firebase';

async function obtenerDetallesCliente(customerId: string) {
  try {
    const customer = await customersService.getCustomerById(customerId);

    if (!customer) {
      console.log('Cliente no encontrado');
      return;
    }

    console.log('=== INFORMACIÓN DEL CLIENTE ===');
    console.log(`Empresa: ${customer.companyName}`);
    console.log(`RFC: ${customer.rfc}`);
    console.log(`Estado: ${customer.status}`);
    
    console.log('\n=== DIRECCIÓN DE INSTALACIÓN ===');
    const addr = customer.installationAddress;
    console.log(`${addr.street}`);
    console.log(`${addr.city}, ${addr.state} ${addr.zipCode}, ${addr.country}`);
    
    if (addr.geoLocation) {
      console.log(`Coordenadas: ${addr.geoLocation.latitude}, ${addr.geoLocation.longitude}`);
    }

    console.log('\n=== CONTACTOS PRINCIPALES ===');
    customer.primaryContacts.forEach(contact => {
      console.log(`- ${contact.name} (${contact.role})`);
      console.log(`  Email: ${contact.email}`);
      console.log(`  Teléfono: ${contact.phone}`);
    });

    console.log('\n=== EQUIPOS INSTALADOS ===');
    if (customer.installedEquipments.length === 0) {
      console.log('Sin equipos instalados');
    } else {
      customer.installedEquipments.forEach(eq => {
        console.log(`- ${eq.productName} (Cantidad: ${eq.quantity})`);
        console.log(`  Serial: ${eq.serialNumber}`);
        console.log(`  Instalado: ${eq.installationDate.toLocaleDateString('es-MX')}`);
        if (eq.nextMaintenanceDate) {
          console.log(`  Próx. Mantenimiento: ${eq.nextMaintenanceDate.toLocaleDateString('es-MX')}`);
        }
        if (eq.notes) {
          console.log(`  Notas: ${eq.notes}`);
        }
      });
    }
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Ejemplo 8: Cambiar Estado de Cliente

```typescript
import { customersService } from '@/firebase';

async function cambiarEstadoCliente(customerId: string) {
  try {
    // Suspender cliente
    await customersService.updateCustomer(customerId, {
      status: 'SUSPENDIDO'
    });

    console.log('Cliente suspendido');

    // Más tarde, reactivar cliente
    await customersService.updateCustomer(customerId, {
      status: 'ACTIVO'
    });

    console.log('Cliente reactivado');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Ejemplo 9: Remover Equipo de Cliente

```typescript
import { customersService } from '@/firebase';

async function removerEquipoDelCliente(
  customerId: string,
  productId: string
) {
  try {
    await customersService.removeInstalledEquipment(customerId, productId);
    console.log('Equipo removido del cliente');
  } catch (error) {
    console.error('Error al remover equipo:', error);
  }
}
```

## Ejemplo 10: Componente Completo con CRUD

```typescript
import React, { useState } from 'react';
import { useCustomers } from '@/hooks';
import type { Customer } from '@/firebase';

interface FormData {
  companyName: string;
  rfc: string;
  city: string;
  state: string;
  zipCode: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

const initialFormData: FormData = {
  companyName: '',
  rfc: '',
  city: '',
  state: '',
  zipCode: '',
  contactName: '',
  contactEmail: '',
  contactPhone: ''
};

export const CustomersManager: React.FC = () => {
  const { customers, loading, error, addCustomer, updateCustomer, deleteCustomer } = useCustomers();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const customerData = {
        companyName: formData.companyName,
        rfc: formData.rfc,
        installationAddress: {
          street: '',
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: 'México'
        },
        primaryContacts: [
          {
            name: formData.contactName,
            email: formData.contactEmail,
            phone: formData.contactPhone
          }
        ],
        installedEquipments: []
      };

      if (editingId) {
        await updateCustomer(editingId, customerData);
        setEditingId(null);
      } else {
        await addCustomer(customerData);
      }

      setFormData(initialFormData);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="customers-manager">
      <h2>Gestión de Clientes</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="companyName"
          placeholder="Nombre Empresa"
          value={formData.companyName}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="rfc"
          placeholder="RFC"
          value={formData.rfc}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="city"
          placeholder="Ciudad"
          value={formData.city}
          onChange={handleInputChange}
          required
        />
        <input
          type="text"
          name="contactName"
          placeholder="Nombre Contacto"
          value={formData.contactName}
          onChange={handleInputChange}
          required
        />
        <input
          type="email"
          name="contactEmail"
          placeholder="Email"
          value={formData.contactEmail}
          onChange={handleInputChange}
          required
        />
        <button type="submit">
          {editingId ? 'Actualizar' : 'Agregar'} Cliente
        </button>
      </form>

      {loading && <p>Cargando...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      <table>
        <thead>
          <tr>
            <th>Empresa</th>
            <th>RFC</th>
            <th>Ciudad</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer.id}>
              <td>{customer.companyName}</td>
              <td>{customer.rfc}</td>
              <td>{customer.installationAddress.city}</td>
              <td>
                <button onClick={() => {
                  setEditingId(customer.id!);
                  setFormData({
                    companyName: customer.companyName,
                    rfc: customer.rfc,
                    city: customer.installationAddress.city,
                    state: customer.installationAddress.state,
                    zipCode: customer.installationAddress.zipCode,
                    contactName: customer.primaryContacts[0]?.name || '',
                    contactEmail: customer.primaryContacts[0]?.email || '',
                    contactPhone: customer.primaryContacts[0]?.phone || ''
                  });
                }}>
                  Editar
                </button>
                <button onClick={() => deleteCustomer(customer.id!)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

## Notas Importantes

1. **Manejo de RFC:**
   - Se almacena automáticamente en mayúsculas
   - No permite duplicados
   - La búsqueda es case-insensitive

2. **Timestamps:**
   - Las fechas se convierten automáticamente
   - Firebase gestiona createdAt y updatedAt automáticamente

3. **Equipos Instalados:**
   - Se pueden agregar, actualizar o remover individualmente
   - Cada equipo tiene su propio ciclo de mantenimiento

4. **Manejo de Errores:**
   - Siempre envuelve las llamadas en try-catch
   - El hook maneja errores automáticamente

5. **Performance:**
   - El hook carga todos los clientes al montar
   - Considera usar `fetchCustomersByStatus()` para filtros iniciales
