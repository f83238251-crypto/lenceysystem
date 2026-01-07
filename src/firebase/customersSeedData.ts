import type { Customer } from './customersService';
import { customersService } from './customersService';

const customersDataArray: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    companyName: 'Manufactura Industrial XYZ S.A. de C.V.',
    rfc: 'MIX970115ABC',
    installationAddress: {
      street: 'Calle Industrial 123, Lote 5',
      city: 'Monterrey',
      state: 'Nuevo León',
      zipCode: '64000',
      country: 'México',
      geoLocation: {
        latitude: 25.6866,
        longitude: -100.3161,
        address: 'Zona Industrial Monterrey, México',
      },
    },
    primaryContacts: [
      {
        name: 'Ingeniero Carlos Rodríguez',
        email: 'carlos.rodriguez@mxyz.com.mx',
        phone: '+52 81 1234 5678',
        role: 'Gerente de Operaciones',
      },
      {
        name: 'Ing. María López',
        email: 'maria.lopez@mxyz.com.mx',
        phone: '+52 81 8765 4321',
        role: 'Supervisora de Mantenimiento',
      },
    ],
    installedEquipments: [
      {
        productId: 'prod_001',
        productName: 'Compresor Industrial 50HP',
        installationDate: new Date('2023-06-15'),
        quantity: 2,
        serialNumber: 'COMP-50HP-001',
        lastMaintenanceDate: new Date('2024-12-10'),
        nextMaintenanceDate: new Date('2025-03-10'),
        notes: 'Mantener a presión máxima de 120 PSI',
      },
      {
        productId: 'prod_002',
        productName: 'Soldadora MIG 300A',
        installationDate: new Date('2023-08-20'),
        quantity: 3,
        serialNumber: 'SOLD-MIG-002',
        lastMaintenanceDate: new Date('2024-11-15'),
        nextMaintenanceDate: new Date('2025-02-15'),
      },
    ],
    status: 'ACTIVO',
  },
  {
    companyName: 'Servicios Técnicos del Noreste S.A.',
    rfc: 'STN850620XYZ',
    installationAddress: {
      street: 'Avenida Paseo de la Reforma 505',
      city: 'Ciudad de México',
      state: 'CDMX',
      zipCode: '06500',
      country: 'México',
      geoLocation: {
        latitude: 25.4267,
        longitude: -101.0031,
        address: 'Centro Empresarial, CDMX, México',
      },
    },
    primaryContacts: [
      {
        name: 'Lic. Roberto Fernández',
        email: 'roberto.fernandez@stn.com.mx',
        phone: '+52 55 5555 1234',
        role: 'Director General',
      },
    ],
    installedEquipments: [
      {
        productId: 'prod_003',
        productName: 'Generador Diésel 100KW',
        installationDate: new Date('2022-03-10'),
        quantity: 1,
        serialNumber: 'GEN-100KW-001',
        lastMaintenanceDate: new Date('2024-10-20'),
        nextMaintenanceDate: new Date('2025-01-20'),
        notes: 'Revisión de filtros cada 2 meses',
      },
    ],
    status: 'ACTIVO',
  },
  {
    companyName: 'Distribuidora de Materiales Primos S.A. de C.V.',
    rfc: 'DMP920805LMN',
    installationAddress: {
      street: 'Boulevard Industrial s/n',
      city: 'Guadalajara',
      state: 'Jalisco',
      zipCode: '45010',
      country: 'México',
    },
    primaryContacts: [
      {
        name: 'Arq. Patricia Gómez',
        email: 'patricia@dmp.com.mx',
        phone: '+52 33 1234 5678',
        role: 'Coordinadora de Proyectos',
      },
      {
        name: 'Téc. Javier Campos',
        email: 'javier.campos@dmp.com.mx',
        phone: '+52 33 8765 4321',
        role: 'Técnico de Mantenimiento',
      },
    ],
    installedEquipments: [],
    status: 'INACTIVO',
  },
];

export const seedCustomersData = async () => {
  try {
    console.log('Iniciando seeding de datos de clientes...');

    // Check if customers already exist
    const existingCustomers = await customersService.getAllCustomers();
    if (existingCustomers.length > 0) {
      console.log('Los clientes ya existen en la base de datos.');
      return;
    }

    for (const customerData of customersDataArray) {
      const customerId = await customersService.createCustomer(customerData);
      console.log(
        `Cliente creado exitosamente: ${customerData.companyName} (ID: ${customerId})`
      );
    }

    console.log('Seeding de clientes completado exitosamente.');
  } catch (error) {
    console.error('Error en el seeding de clientes:', error);
    throw error;
  }
};
