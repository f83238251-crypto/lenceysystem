// Script de ejemplo para cargar datos de prueba en Firestore
// Ejecutar desde Firebase Console o desde la aplicación

import { inventoryService } from '@/firebase';

export const seedInventoryData = async () => {
  const sampleProducts = [
    // Equipos
    {
      sku: 'EQ-001',
      name: 'Taladro Profesional DeWalt DCD790D2',
      type: 'EQUIPO' as const,
      stock: 5,
      price: 89.99,
      isSaleable: true,
    },
    {
      sku: 'EQ-002',
      name: 'Sierra Circular Makita 5007MG',
      type: 'EQUIPO' as const,
      stock: 3,
      price: 125.00,
      isSaleable: true,
    },
    {
      sku: 'EQ-003',
      name: 'Compresor de Aire Portátil 24L',
      type: 'EQUIPO' as const,
      stock: 2,
      price: 199.99,
      isSaleable: true,
    },
    {
      sku: 'EQ-004',
      name: 'Generador Eléctrico 5000W',
      type: 'EQUIPO' as const,
      stock: 1,
      price: 450.00,
      isSaleable: false,
    },

    // Materiales
    {
      sku: 'MAT-001',
      name: 'Tornillos Phillips 2.5mm (caja 100)',
      type: 'MATERIAL' as const,
      stock: 150,
      price: 12.50,
      isSaleable: true,
    },
    {
      sku: 'MAT-002',
      name: 'Tuercas M8 Zinc (bolsa 50)',
      type: 'MATERIAL' as const,
      stock: 200,
      price: 8.75,
      isSaleable: true,
    },
    {
      sku: 'MAT-003',
      name: 'Arandelas de Nylon (bolsa 100)',
      type: 'MATERIAL' as const,
      stock: 300,
      price: 6.25,
      isSaleable: true,
    },
    {
      sku: 'MAT-004',
      name: 'Cable Eléctrico 2.5mm (metro)',
      type: 'MATERIAL' as const,
      stock: 50,
      price: 2.99,
      isSaleable: true,
    },
    {
      sku: 'MAT-005',
      name: 'Pintura Acrílica Blanca 4L',
      type: 'MATERIAL' as const,
      stock: 8,
      price: 45.00,
      isSaleable: true,
    },

    // Herramientas
    {
      sku: 'HER-001',
      name: 'Destornillador Phillips Set 6pz',
      type: 'HERRAMIENTA' as const,
      stock: 4,
      price: 35.00,
      isSaleable: false,
      status: 'DISPONIBLE' as const,
    },
    {
      sku: 'HER-002',
      name: 'Juego de Llaves Ajustables 12pz',
      type: 'HERRAMIENTA' as const,
      stock: 3,
      price: 55.00,
      isSaleable: false,
      status: 'DISPONIBLE' as const,
    },
    {
      sku: 'HER-003',
      name: 'Martillo de Carpintero 1kg',
      type: 'HERRAMIENTA' as const,
      stock: 6,
      price: 28.50,
      isSaleable: false,
      status: 'DISPONIBLE' as const,
    },
    {
      sku: 'HER-004',
      name: 'Nivel Laser Automático 30m',
      type: 'HERRAMIENTA' as const,
      stock: 2,
      price: 120.00,
      isSaleable: false,
      status: 'EN_USO' as const,
    },
    {
      sku: 'HER-005',
      name: 'Cinta Métrica 5m',
      type: 'HERRAMIENTA' as const,
      stock: 9,
      price: 15.50,
      isSaleable: false,
      status: 'DISPONIBLE' as const,
    },
    {
      sku: 'HER-006',
      name: 'Sierra Manual de Corte',
      type: 'HERRAMIENTA' as const,
      stock: 3,
      price: 42.00,
      isSaleable: false,
      status: 'TALLER' as const,
    },
  ];

  try {
    console.log('Iniciando carga de datos de prueba...');
    
    for (const product of sampleProducts) {
      await inventoryService.addProduct(product);
      console.log(`✓ Agregado: ${product.name}`);
    }
    
    console.log(`✓ Todos ${sampleProducts.length} productos cargados exitosamente`);
    return true;
  } catch (error) {
    console.error('Error cargando datos de prueba:', error);
    return false;
  }
};

// Uso en la aplicación:
// 1. Importa la función
// 2. Llámala una sola vez cuando sea necesario
// 
// import { seedInventoryData } from '@/path/to/this/file';
// 
// // En un componente o en el inicializador
// await seedInventoryData();
