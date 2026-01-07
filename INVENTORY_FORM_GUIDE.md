# InventoryForm Component - Documentación

## Descripción General

`InventoryForm` es un componente React que reemplaza a `ProductModal` y proporciona un formulario avanzado para crear y editar productos en el inventario. Utiliza el componente `Panel` de Fluent UI para una mejor experiencia visual.

## Características Principales

### 1. **Panel de Fluent UI**
- Abre como un panel lateral (medium size)
- Footer con botones Cancelar y Agregar/Actualizar
- Cierre fácil con botón de cruz

### 2. **Validaciones Estrictas**

#### Validación de SKU Único
```typescript
// Si es nuevo producto
if (existingSKUs.includes(formData.sku)) {
  newErrors.sku = 'Este SKU ya existe en el inventario';
}

// Si es edición, permite el mismo SKU
formData.sku !== editingProduct?.sku
```

#### Validación de Campos Numéricos
```typescript
if (formData.stock < 0) {
  newErrors.stock = 'Stock no puede ser negativo';
}

if (formData.price < 0) {
  newErrors.price = 'Precio no puede ser negativo';
}
```

#### Validación de Campos Requeridos
- SKU: Requerido y único
- Nombre: Requerido
- Tipo: Requerido
- Stock: Requerido (no negativo)
- Marca (EQUIPO): Requerida
- BTU (EQUIPO): Requerida

### 3. **Lógica Dinámica por Tipo**

#### Si el usuario selecciona **EQUIPO**:
```
├── Marca (TextField) - Requerido
├── BTU (TextField) - Requerido
├── Tipo de Gas (Dropdown)
│   ├── R22
│   ├── R410A
│   └── R32
├── Precio de Venta (TextField)
└── Vendible (Checkbox)
```

#### Si el usuario selecciona **MATERIAL**:
```
├── Precio de Venta (TextField)
└── Vendible (Checkbox)
```

#### Si el usuario selecciona **HERRAMIENTA**:
```
├── Precio de Referencia (TextField)
├── Estado Inicial (Dropdown) - Requerido
│   ├── Disponible
│   ├── En uso
│   └── Taller
└── [Sin campo Vendible - siempre false]
├── Información: "Las herramientas no son vendibles..."
```

### 4. **Manejo de Estado**

```typescript
// Estado principal del producto
const [formData, setFormData] = useState<Omit<Product, 'id'>>({
  sku: '',
  name: '',
  type: 'EQUIPO',
  stock: 0,
  price: 0,
  isSaleable: true,
});

// Campos adicionales para EQUIPO
const [brand, setBrand] = useState('');
const [btu, setBtu] = useState('');
const [gasType, setGasType] = useState('R22');

// Control de errores y guardado
const [errors, setErrors] = useState<Record<string, string>>({});
const [isSaving, setIsSaving] = useState(false);
```

### 5. **Props Interface**

```typescript
interface InventoryFormProps {
  isOpen: boolean;                    // Controla si el panel está abierto
  onClose: () => void;                // Callback al cerrar
  onSave: (product: Omit<Product, 'id'>) => void;  // Callback al guardar
  editingProduct?: Product;           // Producto siendo editado (undefined = crear)
  existingSKUs: string[];             // Lista de SKUs existentes para validar unicidad
}
```

### 6. **Integración con InventoryView**

En `InventoryView.tsx`:

```typescript
// Pasar lista de SKUs existentes
<InventoryForm
  isOpen={isModalOpen}
  onClose={() => {
    setIsModalOpen(false);
    setEditingProduct(undefined);
  }}
  onSave={handleSaveProduct}
  editingProduct={editingProduct}
  existingSKUs={products.map((p) => p.sku)}  // ✓ NUEVO
/>
```

## Flujo de Uso

### Crear Nuevo Producto

1. Click en "Agregar Producto" → `handleAddProduct()`
2. Panel abre con campos vacíos
3. Usuario completa SKU, Nombre, Tipo
4. Campos dinámicos aparecen según tipo seleccionado
5. Usuario completa campos específicos
6. Click "Agregar" → Validación → Firebase → Reload

### Editar Producto

1. Click en icono Lápiz → `handleEditProduct(item)`
2. Panel abre con datos del producto
3. Campo SKU no es revalidado (permite el mismo)
4. Usuario modifica campos
5. Click "Actualizar" → Validación → Firebase → Reload

## Componentes Fluent UI Utilizados

| Componente | Uso |
|-----------|-----|
| `Panel` | Contenedor principal |
| `TextField` | Inputs de texto (SKU, Nombre, Marca, BTU) |
| `TextField type="number"` | Inputs numéricos (Stock, Precio) |
| `Dropdown` | Selección (Tipo, Tipo de Gas, Estado) |
| `PrimaryButton` | Botón de acción (Agregar/Actualizar) |
| `DefaultButton` | Botón secundario (Cancelar) |

## Validaciones en Acción

### Ejemplo 1: SKU Duplicado
```
Usuario ingresa: SKU-001 (ya existe)
Error mostrado: "Este SKU ya existe en el inventario"
Botón deshabilitado: No
```

### Ejemplo 2: Stock Negativo
```
Usuario ingresa: -5
Error mostrado: "Stock no puede ser negativo"
```

### Ejemplo 3: EQUIPO sin Marca
```
Usuario selecciona: EQUIPO
Usuario intenta guardar sin llenar Marca
Error mostrado: "Marca es requerida para equipos"
```

## Mejoras vs ProductModal

| Aspecto | ProductModal | InventoryForm |
|--------|-------------|---|
| UI | Modal | Panel (lateral) |
| SKU Validación | No | ✓ Sí (único) |
| Campos Dinámicos | No | ✓ Sí (por tipo) |
| Marca/BTU/Gas | No | ✓ Sí (EQUIPO) |
| Estado Inicial | No | ✓ Sí (HERRAMIENTA) |
| Mensajes Informativos | No | ✓ Sí (para herramientas) |
| Estado de Guardado | No | ✓ Sí (isSaving) |

## Ejemplo de Datos Completo

### Crear EQUIPO
```json
{
  "sku": "EQ-AC-001",
  "name": "Aire Acondicionado LG 12000 BTU",
  "type": "EQUIPO",
  "stock": 3,
  "price": 299.99,
  "isSaleable": true,
  "brand": "LG",
  "btu": "12000",
  "gasType": "R410A"
}
```

### Crear HERRAMIENTA
```json
{
  "sku": "HER-SAW-001",
  "name": "Sierra Circular Makita",
  "type": "HERRAMIENTA",
  "stock": 2,
  "price": 125.00,
  "isSaleable": false,
  "status": "DISPONIBLE"
}
```

## Notas de Implementación

1. **existingSKUs Prop**: Se actualiza automáticamente en cada render de InventoryView
2. **Campos Adicionales**: Brand, BTU, GasType se envían en metadatos (estructura extensible)
3. **Estado de Guardado**: `isSaving` desactiva todos los inputs durante la operación
4. **Reset en Cierre**: `resetForm()` limpia todos los estados al cerrar o guardar
5. **Manejo de Errores**: Try/catch envuelve la operación de guardado

## Próximas Mejoras Posibles

- [ ] Autocompletado de Marca desde historial
- [ ] Búsqueda de BTU estándar (9000, 12000, 18000, 24000)
- [ ] Vista previa de campos adicionales
- [ ] Edición en línea de campos simple (directamente en tabla)
- [ ] Importación CSV de productos
