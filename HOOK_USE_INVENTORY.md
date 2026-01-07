# Hook useInventory - Documentación Completa

## Descripción General

`useInventory` es un custom hook React que encapsula toda la lógica de gestión de productos del inventario, incluyendo:

✅ Escucha en tiempo real con `onSnapshot` de Firebase
✅ Filtrado automático por tipo de producto
✅ CRUD completo (Create, Read, Update, Delete)
✅ Manejo centralizado de errores
✅ Loading state

---

## Interface

```typescript
interface UseInventoryReturn {
  products: Product[];                    // Array de todos los productos
  filteredProducts: Product[];            // Array filtrado (por tipo seleccionado)
  loading: boolean;                       // Estado de carga inicial
  error: string | null;                   // Mensaje de error si existe
  currentFilter: FilterType;              // Filtro actual ('Todos', 'EQUIPO', etc.)
  filterByType: (type: FilterType) => void;      // Cambiar filtro
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;     // Crear
  updateProduct: (id: string, product: Omit<Product, 'id'>) => Promise<void>;  // Actualizar
  deleteProduct: (id: string) => Promise<void>;                    // Eliminar
}

type FilterType = 'Todos' | 'EQUIPO' | 'MATERIAL' | 'HERRAMIENTA';
```

---

## Características Principales

### 1. **onSnapshot - Escucha en Tiempo Real**

```typescript
useEffect(() => {
  let unsubscribe: Unsubscribe | undefined;

  const setupListener = async () => {
    try {
      const productsRef = collection(db, 'products');
      
      // Configurar listener
      unsubscribe = onSnapshot(
        productsRef,
        (snapshot) => {
          // Actualizar estado cuando cambian datos
          const productsData: Product[] = [];
          snapshot.forEach((doc) => {
            productsData.push({
              id: doc.id,
              ...(doc.data() as Omit<Product, 'id'>),
            });
          });
          setProducts(productsData);
        },
        (err) => {
          // Manejar error de conexión
          setError(`Error al conectar: ${err.message}`);
        }
      );
    } catch (err) {
      setError(`Error inicializando: ${err.message}`);
    }
  };

  setupListener();

  // Cleanup: desuscribirse al desmontar
  return () => {
    if (unsubscribe) {
      unsubscribe();
    }
  };
}, []);
```

**Ventajas:**
- ✅ Actualización automática cuando hay cambios en Firestore
- ✅ No requiere polling (mejor performance)
- ✅ Desuscripción automática al desmontar

### 2. **Filtrado Dinámico**

```typescript
// Actualiza automáticamente cuando cambian products o currentFilter
useEffect(() => {
  if (currentFilter === 'Todos') {
    setFilteredProducts(products);
  } else {
    setFilteredProducts(
      products.filter((p) => p.type === currentFilter)
    );
  }
}, [products, currentFilter]);

// Función para cambiar filtro
const filterByType = useCallback((type: FilterType) => {
  setCurrentFilter(type);
}, []);
```

**Flujo:**
1. Usuario hace click en Pivot tab
2. Se llama `filterByType('EQUIPO')`
3. `currentFilter` cambia
4. `useEffect` recalcula `filteredProducts`
5. UI se actualiza automáticamente

### 3. **CRUD Operations**

#### Crear Producto
```typescript
const addProduct = useCallback(
  async (product: Omit<Product, 'id'>) => {
    try {
      setError(null);
      await inventoryService.addProduct(product);
      // onSnapshot se dispara automáticamente
    } catch (err) {
      setError(`Error al agregar: ${err.message}`);
      throw err;
    }
  },
  []
);
```

#### Actualizar Producto
```typescript
const updateProduct = useCallback(
  async (id: string, product: Omit<Product, 'id'>) => {
    try {
      setError(null);
      await inventoryService.updateProduct(id, product);
      // onSnapshot se dispara automáticamente
    } catch (err) {
      setError(`Error al actualizar: ${err.message}`);
      throw err;
    }
  },
  []
);
```

#### Eliminar Producto
```typescript
const deleteProduct = useCallback(
  async (id: string) => {
    try {
      setError(null);
      await inventoryService.deleteProduct(id);
      // onSnapshot se dispara automáticamente
    } catch (err) {
      setError(`Error al eliminar: ${err.message}`);
      throw err;
    }
  },
  []
);
```

---

## Uso en Componentes

### Ejemplo 1: InventoryView

```typescript
import { useInventory } from '@/hooks';

export const InventoryView: React.FC = () => {
  const {
    filteredProducts,
    loading,
    error,
    currentFilter,
    filterByType,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useInventory();

  // Usar en JSX
  return (
    <>
      {error && <div className="error">{error}</div>}
      
      <Pivot
        selectedKey={currentFilter}
        onLinkClick={(item) => {
          filterByType(item?.props.itemKey as FilterType);
        }}
      >
        {/* Tabs */}
      </Pivot>

      {loading ? (
        <div>Cargando...</div>
      ) : (
        <DetailsList items={filteredProducts} />
      )}
    </>
  );
};
```

### Ejemplo 2: Guardar Producto desde Form

```typescript
const handleSaveProduct = async (productData: Omit<Product, 'id'>) => {
  try {
    if (editingProduct?.id) {
      await updateProduct(editingProduct.id, productData);
    } else {
      await addProduct(productData);
    }
    // onSnapshot actualizará automáticamente
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Ejemplo 3: Eliminar con Confirmación

```typescript
const handleDeleteProduct = async (item: Product) => {
  if (item.id && window.confirm(`¿Eliminar ${item.name}?`)) {
    try {
      await deleteProduct(item.id);
      // onSnapshot actualizará automáticamente
    } catch (error) {
      console.error('Error:', error);
    }
  }
};
```

---

## Flujo de Datos

### Agregar Nuevo Producto

```
Usuario completa Form
    ↓
handleSaveProduct() llama addProduct()
    ↓
inventoryService.addProduct(data)
    ↓
Documento se agrega a Firestore
    ↓
onSnapshot se dispara (listener activo)
    ↓
setProducts() actualiza estado
    ↓
useEffect de filtrado se ejecuta
    ↓
setFilteredProducts() actualiza
    ↓
Componente re-renderiza con nuevo producto
```

### Cambiar Filtro

```
Usuario hace click en Pivot tab "EQUIPO"
    ↓
filterByType('EQUIPO')
    ↓
setCurrentFilter('EQUIPO')
    ↓
useEffect del filtro se ejecuta
    ↓
Calcula filtro: products.filter(p => p.type === 'EQUIPO')
    ↓
setFilteredProducts()
    ↓
Componente re-renderiza solo productos EQUIPO
```

---

## Ventajas vs Código Anterior

### Antes (sin hook)

```typescript
// En InventoryView
const [products, setProducts] = useState<Product[]>([]);
const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
const [loading, setLoading] = useState(true);
const [selectedFilter, setSelectedFilter] = useState<FilterType>('Todos');

useEffect(() => {
  loadProducts();
}, []);

useEffect(() => {
  filterProducts(selectedFilter);
}, [products, selectedFilter]);

const loadProducts = async () => {
  const allProducts = await inventoryService.getAllProducts();
  setProducts(allProducts);
};

const filterProducts = (filter: FilterType) => {
  if (filter === 'Todos') {
    setFilteredProducts(products);
  } else {
    setFilteredProducts(products.filter((p) => p.type === filter));
  }
};

// + más código...
```

### Después (con hook)

```typescript
// En InventoryView
const {
  filteredProducts,
  loading,
  currentFilter,
  filterByType,
  products,
  addProduct,
  updateProduct,
  deleteProduct,
} = useInventory();

// Lógica completa centralizada y reutilizable
```

**Beneficios:**
✅ Código más limpio (lógica separada)
✅ Reutilizable en otros componentes
✅ Escucha en tiempo real automática
✅ No requiere llamar loadProducts()
✅ Menos estado en InventoryView
✅ Más fácil de testear

---

## Manejo de Errores

### Estructura de Error

```typescript
const [error, setError] = useState<string | null>(null);

// Cada operación puede generar error:
// - "Error al conectar con Firebase: ..."
// - "Error al agregar producto: ..."
// - "Error al actualizar producto: ..."
// - "Error al eliminar producto: ..."
```

### Mostrar Error en UI

```typescript
{error && (
  <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">
    {error}
  </div>
)}
```

### Limpiar Error Después de Operación

```typescript
const handleSaveProduct = async (productData) => {
  try {
    setError(null);  // Limpiar antes de intentar
    await addProduct(productData);
    // éxito
  } catch (error) {
    // error ya está en state
  }
};
```

---

## Optimizaciones

### useCallback para Funciones

```typescript
const filterByType = useCallback((type: FilterType) => {
  setCurrentFilter(type);
}, []);  // Sin dependencias = misma referencia siempre
```

**Por qué:** Previene re-renders innecesarios en componentes hijos que reciben estas funciones.

### Ordenamiento Automático

```typescript
// Al recibir datos de Firestore
productsData.sort((a, b) => a.sku.localeCompare(b.sku));
setProducts(productsData);
```

**Beneficio:** Productos siempre ordenados por SKU, sin cálculo adicional en cada render.

---

## States Internos

```typescript
const [products, setProducts] = useState<Product[]>([]);
        // Todos los productos de Firestore

const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
        // Productos filtrados por currentFilter

const [loading, setLoading] = useState(true);
        // true mientras se establece listener inicial

const [error, setError] = useState<string | null>(null);
        // null si ok, string con mensaje si hay error

const [currentFilter, setCurrentFilter] = useState<FilterType>('Todos');
        // Filtro actual: 'Todos' | 'EQUIPO' | 'MATERIAL' | 'HERRAMIENTA'
```

---

## Testing

### Test de Filtrado

```typescript
const { filteredProducts, currentFilter, filterByType, products } = useInventory();

// Cambiar filtro
filterByType('EQUIPO');

// Verificar
expect(currentFilter).toBe('EQUIPO');
expect(filteredProducts).toEqual(
  products.filter(p => p.type === 'EQUIPO')
);
```

### Test de CRUD

```typescript
const { addProduct, products } = useInventory();

const initialCount = products.length;
await addProduct({ sku: 'TEST-001', name: 'Test', ... });

// onSnapshot actualiza automáticamente
await waitFor(() => {
  expect(products.length).toBe(initialCount + 1);
});
```

---

## Notas Importantes

1. **onSnapshot es activo:** La escucha está siempre activa mientras el componente está montado
2. **Auto-actualización:** No necesitas llamar a loadProducts() manualmente
3. **Cleanup:** El listener se desuscribe automáticamente al desmontar
4. **Error handling:** Cada operación maneja su propio error
5. **Async/await:** Todas las operaciones CRUD retornan Promises
6. **Performance:** onSnapshot es más eficiente que polling

---

## Próximas Mejoras

- [ ] Paginación de productos
- [ ] Búsqueda por SKU/nombre
- [ ] Ordenamiento por columna
- [ ] Filtros avanzados
- [ ] Caché local para offline
- [ ] Historial de cambios
