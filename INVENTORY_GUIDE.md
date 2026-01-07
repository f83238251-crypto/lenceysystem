# Guía de Uso - Módulo de Inventario

## Inicio Rápido

### 1. Configurar Firebase

Antes de usar el módulo, configura tus credenciales en `.env`:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

### 2. Crear la Colección en Firebase

En Firestore Console, crea una colección llamada `products`.

### 3. Ver la Aplicación

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

## Funcionalidades

### Panel de Inventario

La vista principal muestra una tabla con todos los productos del inventario.

**Columnas:**
- **SKU**: Identificador único del producto
- **Nombre**: Descripción del producto
- **Tipo**: Categoría con badge coloreado
- **Stock**: Cantidad disponible (rojo si < 10)
- **Precio**: Valor unitario
- **Estado**: Específico por tipo
- **Acciones**: Editar y eliminar

### Filtrado por Tipo

Usa las pestañas para filtrar:
- **Todos**: Muestra todos los productos
- **Equipos**: Solo productos tipo EQUIPO
- **Materiales**: Solo productos tipo MATERIAL
- **Herramientas**: Solo productos tipo HERRAMIENTA

### Agregar Producto

1. Haz click en "Agregar Producto"
2. Completa el formulario:
   - **SKU**: Código único (ej: EQ001)
   - **Nombre**: Descripción (ej: Taladro Profesional)
   - **Tipo**: Selecciona categoría
   - **Stock**: Cantidad disponible
   - **Precio**: Costo unitario
   - **Vendible**: (solo no-herramientas) Si se puede vender
   - **Estado**: (solo herramientas) Disponible/En uso/Taller

3. Haz click en "Agregar"

### Editar Producto

1. En la fila del producto, haz click en el icono Lápiz
2. Modifica los campos necesarios
3. Haz click en "Actualizar"

### Eliminar Producto

1. En la fila del producto, haz click en el icono Basura
2. Confirma la eliminación
3. El producto se elimina del inventario

### Cambiar Estado de Herramienta

Solo para productos tipo HERRAMIENTA:

1. En la columna "Estado", abre el dropdown
2. Selecciona:
   - **Disponible**: Listo para usar
   - **En uso**: Actualmente en uso
   - **Taller**: Requiere mantenimiento
3. El cambio se guarda automáticamente

## Ejemplos de Datos

### Equipo Vendible

```
SKU: EQ-001
Nombre: Taladro Profesional DeWalt
Tipo: EQUIPO
Stock: 5
Precio: 89.99
Vendible: Sí
```

### Material

```
SKU: MAT-001
Nombre: Tornillos 2.5mm (caja 100)
Tipo: MATERIAL
Stock: 150
Precio: 12.50
Vendible: Sí
```

### Herramienta

```
SKU: HER-001
Nombre: Sierra Circular Makita
Tipo: HERRAMIENTA
Stock: 2
Precio: 125.00
Vendible: No (automático)
Estado: Disponible
```

## Validaciones

El sistema valida automáticamente:

- ✅ SKU y Nombre son requeridos
- ✅ Stock no puede ser negativo
- ✅ Precio no puede ser negativo
- ✅ Herramientas siempre están marcadas como "No Vendible"
- ✅ Stock menor a 10 se resalta en rojo
- ✅ Solo herramientas tienen campo de Estado

## Consejos

### Mejor Práctica de SKU

Usa un patrón consistente:
- `EQ-XXX` para equipos
- `MAT-XXX` para materiales
- `HER-XXX` para herramientas

Ej: EQ-001, EQ-002, MAT-001, HER-001

### Alertas de Stock Bajo

Presta atención a los números de stock en rojo (< 10). 
Estos productos necesitan reorden.

### Estados de Herramienta

- **Disponible**: Lista para usar
- **En uso**: Actualmente con usuario/departamento
- **Taller**: Esperando reparación/mantenimiento

## Solución de Problemas

### No aparecen productos

1. Verifica credenciales de Firebase en `.env`
2. Asegúrate de que la colección `products` existe
3. Revisa la consola del navegador para errores

### Modal no abre

Comprueba que Fluent UI esté correctamente instalado:
```bash
npm install @fluentui/react
```

### Cambios no se guardan

1. Verifica que Firebase Firestore está habilitado
2. Comprueba las reglas de seguridad en Firestore
3. Revisa si hay errores en la consola

## API del Servicio

### Obtener Productos

```typescript
import { inventoryService } from '@/firebase';

// Todos los productos
const all = await inventoryService.getAllProducts();

// Por tipo
const equipment = await inventoryService.getProductsByType('EQUIPO');

// Solo vendibles (para cotizaciones)
const sellable = await inventoryService.getSaleableProducts();
```

### Crear Producto

```typescript
await inventoryService.addProduct({
  sku: 'EQ-001',
  name: 'Producto',
  type: 'EQUIPO',
  stock: 10,
  price: 99.99,
  isSaleable: true,
});
```

### Actualizar Producto

```typescript
await inventoryService.updateProduct('doc-id', {
  stock: 15,
  price: 99.99,
  // ... otros campos
});
```

### Cambiar Estado de Herramienta

```typescript
await inventoryService.updateToolStatus('doc-id', 'EN_USO');
```

### Eliminar Producto

```typescript
await inventoryService.deleteProduct('doc-id');
```

## Integración con Otros Módulos

El servicio es independiente y puede usarse en cualquier componente:

```typescript
import { inventoryService } from '@/firebase';

// En tus componentes
const products = await inventoryService.getSaleableProducts();
// Usar para crear cotizaciones, órdenes, etc.
```

---

**Nota**: Asegúrate de tener Firebase configurado y las variables de entorno correctamente establecidas antes de usar el módulo.
