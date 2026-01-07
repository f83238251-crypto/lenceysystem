# Cambios Recientes - InventoryForm Component

## Resumen Ejecutivo

Se ha implementado un **nuevo componente `InventoryForm`** que reemplaza a `ProductModal` con las siguientes mejoras:

✅ Panel de Fluent UI (interfaz lateral profesional)
✅ Validación estricta de SKU único
✅ Validación de campos numéricos (stock/precio ≥ 0)
✅ Lógica dinámica según tipo de producto
✅ Campos adicionales para EQUIPO (Marca, BTU, Tipo de Gas)
✅ Manejo especial para HERRAMIENTA (Estado Inicial, no vendible)
✅ Error Boundary para configuración de Firebase

---

## Archivos Creados

### 1. **src/components/InventoryForm.tsx**
- Componente con Panel de Fluent UI
- 230+ líneas con toda la lógica
- Validaciones estrictas
- Campos dinámicos por tipo

**Características principales:**
```typescript
interface InventoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'>) => void;
  editingProduct?: Product;
  existingSKUs: string[];  // ← NUEVO: Para validar SKU único
}
```

### 2. **src/components/FirebaseErrorBoundary.tsx**
- Error Boundary elegante
- Detecta errores de Firebase
- Muestra guía de configuración
- Diseño minimalista rojo/blanco

### 3. **FIREBASE_SETUP.md**
- Guía completa de configuración
- Paso a paso desde Firebase Console
- Solución de problemas
- Estructura de Firestore

### 4. **INVENTORY_FORM_GUIDE.md**
- Documentación técnica completa
- Tabla de validaciones
- Ejemplos de datos
- Comparativa con ProductModal

---

## Archivos Modificados

### 1. **src/views/InventoryView.tsx**
```diff
- import { ProductModal } from '@/components'
+ import { InventoryForm } from '@/components'

- <ProductModal
+ <InventoryForm
    isOpen={isModalOpen}
    onClose={() => {...}}
    onSave={handleSaveProduct}
    editingProduct={editingProduct}
+   existingSKUs={products.map((p) => p.sku)}
  />
```

### 2. **src/components/index.ts**
```diff
+ export { InventoryForm } from './InventoryForm';
+ export { FirebaseErrorBoundary } from './FirebaseErrorBoundary';
```

### 3. **src/App.tsx**
```diff
+ import { FirebaseErrorBoundary } from '@/components'

- <div className="min-h-screen bg-white">
+ <FirebaseErrorBoundary>
    <div className="min-h-screen bg-white">
      {currentView === 'inventory' && <InventoryView />}
    </div>
+ </FirebaseErrorBoundary>
```

---

## Validaciones Implementadas

### SKU Único
```typescript
if (existingSKUs.includes(formData.sku) && 
    formData.sku !== editingProduct?.sku) {
  newErrors.sku = 'Este SKU ya existe en el inventario';
}
```

### Stock No Negativo
```typescript
if (formData.stock < 0) {
  newErrors.stock = 'Stock no puede ser negativo';
}
```

### Precio No Negativo
```typescript
if (formData.price < 0) {
  newErrors.price = 'Precio no puede ser negativo';
}
```

### Campos Dinámicos Requeridos
- EQUIPO: Marca, BTU (obligatorios)
- HERRAMIENTA: Estado Inicial (obligatorio)
- MATERIAL: Sin campos adicionales

---

## Lógica Dinámica

### Si type = 'EQUIPO'
```
✓ Mostrar: Marca (TextField)
✓ Mostrar: BTU (TextField)
✓ Mostrar: Tipo de Gas (Dropdown: R22, R410A, R32)
✓ Mostrar: Precio de Venta
✓ Mostrar: Checkbox Vendible
```

### Si type = 'MATERIAL'
```
✓ Mostrar: Precio de Venta
✓ Mostrar: Checkbox Vendible
✗ Ocultar: Campos adicionales
```

### Si type = 'HERRAMIENTA'
```
✗ Ocultar: Precio de Venta (mostrar como "Referencia")
✗ Ocultar: Checkbox Vendible (siempre false)
✓ Mostrar: Estado Inicial (Dropdown: Disponible, En uso, Taller)
✓ Mostrar: Info banner sobre no-vendible
✓ Asignar: isSaleable = false automático
```

---

## Componentes Fluent UI Utilizados

| Componente | Ubicación | Uso |
|-----------|-----------|-----|
| `Panel` | Contenedor | Panel lateral (medium size) |
| `TextField` | Formulario | SKU, Nombre, Marca, BTU, Stock, Precio |
| `Dropdown` | Formulario | Tipo, Tipo de Gas, Estado Inicial |
| `PrimaryButton` | Footer | Agregar/Actualizar |
| `DefaultButton` | Footer | Cancelar |
| `IDropdownOption` | Tipos | Opciones de dropdown |

---

## Estados del Componente

```typescript
// Datos del producto
const [formData, setFormData] = useState<Omit<Product, 'id'>>

// Campos adicionales para EQUIPO
const [brand, setBrand] = useState('');
const [btu, setBtu] = useState('');
const [gasType, setGasType] = useState<string>('R22');

// Validaciones y UI
const [errors, setErrors] = useState<Record<string, string>>({});
const [isSaving, setIsSaving] = useState(false);
```

---

## Flujo de Guardado

```
Usuario hace click en "Agregar/Actualizar"
    ↓
validateForm()
    ├─ Validar SKU único (si es nuevo)
    ├─ Validar campos requeridos
    ├─ Validar números ≥ 0
    └─ Validar campos específicos por tipo
    ↓
Si hay errores: Mostrar y retornar
    ↓
Si validación OK:
    ├─ setIsSaving(true)
    ├─ Aplicar reglas de negocio
    │   └─ Si HERRAMIENTA: isSaleable = false, status = 'DISPONIBLE'
    ├─ onSave(productToSave)
    ├─ resetForm()
    └─ setIsSaving(false)
```

---

## Error Boundary para Firebase

El nuevo `FirebaseErrorBoundary` detecta:

```typescript
if (error.message.includes('invalid-api-key') || 
    error.message.includes('Firebase'))
```

Muestra interfaz amigable con:
- ❌ Icono AlertCircle (Lucide)
- 📋 Pasos a seguir
- 🔗 Enlace a Firebase Console
- 📄 Referencia a FIREBASE_SETUP.md

---

## Testing Manual

### Test 1: SKU Duplicado
1. Crear producto con SKU "EQ-001"
2. Abrir form nuevamente
3. Intentar crear otro con mismo SKU
4. ✅ Error: "Este SKU ya existe"

### Test 2: Stock Negativo
1. Seleccionar Tipo: MATERIAL
2. Ingresa Stock: -5
3. Click Agregar
4. ✅ Error: "Stock no puede ser negativo"

### Test 3: EQUIPO - Marca Requerida
1. Seleccionar Tipo: EQUIPO
2. Intentar guardar sin llenar Marca
3. ✅ Error: "Marca es requerida para equipos"

### Test 4: HERRAMIENTA - Auto no-vendible
1. Seleccionar Tipo: HERRAMIENTA
2. Ver que:
   - ✅ Precio se llama "Referencia"
   - ✅ No hay checkbox Vendible
   - ✅ Muestra banner informativo
   - ✅ Campo Estado Inicial visible

### Test 5: Panel - Lógica Dinámica
1. Crear producto tipo EQUIPO
2. Llenar Marca, BTU, Tipo de Gas
3. Cambiar a MATERIAL
4. ✅ Campos adicionales desaparecen
5. Cambiar a HERRAMIENTA
6. ✅ Campos adicionales desaparecen, Estado aparece

---

## Próximas Mejoras Sugeridas

- [ ] Búsqueda de SKU para autocompletado
- [ ] Validación de formato de precio
- [ ] Campos de descripción larga (TextArea)
- [ ] Imágenes de producto
- [ ] Historial de cambios
- [ ] Importación CSV en lote

---

## Compatibilidad

✅ TypeScript 5.6
✅ React 18.3
✅ Fluent UI React
✅ Lucide React
✅ Vite 7.3
✅ Tailwind CSS 3.4

---

## Notas Importantes

1. **existingSKUs**: Se actualiza automáticamente cada render
2. **Edición vs Creación**: Lógica igual, pero SKU se permite igual al original
3. **Reset**: Ocurre al cerrar o después de guardar
4. **isSaving**: Desactiva inputs mientras se guarda
5. **Errores de Firebase**: Capturados por Error Boundary

---

## Cómo Usar

```typescript
// En InventoryView o cualquier componente padre
import { InventoryForm } from '@/components';

<InventoryForm
  isOpen={isOpen}
  onClose={handleClose}
  onSave={handleSave}
  editingProduct={product}  // undefined para crear
  existingSKUs={['EQ-001', 'MAT-002', 'HER-001']}
/>
```

¡Listo para producción!
