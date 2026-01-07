# Módulo de Inventario

## Descripción

El módulo de inventario es un sistema completo de gestión de productos integrado con Firebase Firestore. Permite administrar productos de tres tipos: Equipos, Materiales y Herramientas, con funcionalidades específicas para cada tipo.

## Características Principales

### Tipos de Productos

1. **EQUIPO** - Equipamiento profesional
   - Puede ser vendible o no vendible
   - Se muestra con badge verde (#D1FAE5)

2. **MATERIAL** - Materias primas o suministros
   - Puede ser vendible o no vendible
   - Se muestra con badge índigo (#E0E7FF)

3. **HERRAMIENTA** - Herramientas de trabajo
   - Siempre no vendible (isSaleable=false automático)
   - Posee estados: DISPONIBLE, EN_USO, TALLER
   - Se muestra con badge rojo (#FEE2E2)

## Estructura de Datos

### Interfaz Product

```typescript
interface Product {
  id?: string;
  sku: string;                    // Código de producto único
  name: string;                   // Nombre del producto
  type: ProductType;              // EQUIPO | MATERIAL | HERRAMIENTA
  stock: number;                  // Cantidad disponible
  price: number;                  // Precio unitario
  isSaleable: boolean;            // Puede venderse (false para HERRAMIENTA)
  status?: ToolStatus;            // DISPONIBLE | EN_USO | TALLER (solo herramientas)
  createdAt?: Date;
  updatedAt?: Date;
}
```

## Componentes

### InventoryView ([src/views/InventoryView.tsx](src/views/InventoryView.tsx))

Componente principal que integra:

- **Tabla (DetailsList)**: Visualización de productos con columnas:
  - SKU: Código del producto
  - Nombre: Descripción
  - Tipo: Badge coloreado por tipo
  - Stock: Rojo si es menor a 10 unidades
  - Precio: Formateado con decimales
  - Estado: Dropdown para herramientas, texto para otros
  - Acciones: Editar y eliminar

- **Pivot Tabs**: Filtrado por tipo
  - Todos
  - Equipos
  - Materiales
  - Herramientas

- **CommandBar**: Barra de acciones
  - Botón "Agregar Producto"

### ProductModal ([src/components/ProductModal.tsx](src/components/ProductModal.tsx))

Modal para crear y editar productos con:

- **Formulario con campos**:
  - SKU (requerido)
  - Nombre (requerido)
  - Tipo (dropdown)
  - Stock (número, no negativo)
  - Precio (número, no negativo)
  - Estado (solo para herramientas)
  - Vendible (toggle, solo para no-herramientas)

- **Validaciones**:
  - SKU y Nombre requeridos
  - Stock y Precio no negativos
  - Auto-aplicación de reglas por tipo

## Servicio Firebase

### inventoryService ([src/firebase/inventoryService.ts](src/firebase/inventoryService.ts))

Capa de acceso a datos con métodos:

#### Lectura

- `getAllProducts()` - Obtiene todos los productos
- `getProductsByType(type)` - Filtra por tipo
- `getSaleableProducts()` - Obtiene solo vendibles

#### Escritura

- `addProduct(product)` - Crea nuevo producto
- `updateProduct(id, product)` - Actualiza producto existente
- `deleteProduct(id)` - Elimina producto
- `updateToolStatus(id, status)` - Cambia estado de herramienta

## Flujo de Uso

### Agregar Producto

1. Click en botón "Agregar Producto" (CommandBar)
2. Modal se abre vacío
3. Completa formulario
4. Click "Agregar"
5. Se guarda en Firestore
6. Tabla se recarga

### Editar Producto

1. Click en icono Lápiz en fila de producto
2. Modal se abre con datos del producto
3. Modifica campos necesarios
4. Click "Actualizar"
5. Se actualiza en Firestore
6. Tabla se recarga

### Eliminar Producto

1. Click en icono Basura en fila de producto
2. Confirmación en navegador
3. Se elimina de Firestore
4. Tabla se recarga

### Cambiar Estado de Herramienta

1. En fila de producto tipo HERRAMIENTA
2. Dropdown en columna "Estado"
3. Selecciona nuevo estado
4. Se guarda automáticamente
5. Tabla se actualiza

## Estilos y Diseño

- **Minimalista**: Sin emojis, líneas simples
- **Color Scheme Dynamics 365**:
  - Fondo: #FFFFFF
  - Primario: #005A9E
  - Bordes: #E5E7EB
  - Texto: #242424
  - Secundario: #737373

- **Componentes Fluent UI**: DetailsList, Pivot, Modal, TextField, Dropdown, CommandBar
- **Iconos Lucide**: Plus, Pencil, Trash2
- **Estilos Tailwind**: Responsive, accesible

## Configuración Firebase

Requiere Firestore con colección 'products'. Estructura recomendada:

```
firestore/
  products/
    {productId}/
      sku: string
      name: string
      type: string
      stock: number
      price: number
      isSaleable: boolean
      status: string (opcional)
      createdAt: timestamp
      updatedAt: timestamp
```

## Requisitos

- Firebase 11+
- React 18+
- TypeScript
- Fluent UI React
- Lucide React
- Tailwind CSS

## Variables de Entorno

```env
VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=xxx
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx
```

## Notas de Implementación

### Reglas de Negocio Automáticas

- Productos tipo HERRAMIENTA siempre tienen `isSaleable=false`
- Estado de herramienta por defecto es 'DISPONIBLE'
- Stock menor a 10 se resalta en rojo

### Manejo de Errores

- Try/catch en todas operaciones Firebase
- Logs en consola para debugging
- Confirmación antes de eliminar

### Performance

- Carga de productos en useEffect al montar
- Filtrado en memoria (no en Firestore)
- Tabla virtualizada (DetailsList)
