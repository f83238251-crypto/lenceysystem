# useInventory Hook - Resumen Implementación

## ¿Qué es useInventory?

Es un **custom React hook** que encapsula toda la lógica de gestión del inventario, permitiendo que los componentes accedan a datos en tiempo real sin preocuparse por Firebase, filtrado o estado.

---

## Archivos Creados

### `src/hooks/useInventory.ts` (175 líneas)

**Funcionalidad:**
- ✅ Escucha en tiempo real con `onSnapshot`
- ✅ Filtrado automático por tipo
- ✅ CRUD completo
- ✅ Manejo de errores centralizado
- ✅ Loading state

**Retorna:**
```typescript
{
  products: Product[]                              // Todos
  filteredProducts: Product[]                      // Según filtro
  loading: boolean                                 // Cargando?
  error: string | null                             // Mensaje error
  currentFilter: 'Todos' | 'EQUIPO' | ...         // Filtro actual
  filterByType: (type) => void                     // Cambiar filtro
  addProduct: (product) => Promise<void>          // Crear
  updateProduct: (id, product) => Promise<void>   // Actualizar
  deleteProduct: (id) => Promise<void>            // Eliminar
}
```

---

## Archivos Modificados

### `src/views/InventoryView.tsx`

**Cambios:**
- ❌ Removido: 7 useState hooks
- ❌ Removido: 2 useEffect hooks
- ❌ Removido: Funciones loadProducts() y filterProducts()
- ✅ Agregado: Hook useInventory
- ✅ Agregado: Error display
- ✅ Simplificado: Todos los handlers

**Reducción:** -77 líneas de código (-24%)

### `src/hooks/index.ts`

```diff
  export { useAuth } from './useAuth';
+ export { useInventory } from './useInventory';
```

---

## Cómo Funciona

### 1. Setup Inicial (al montar componente)

```typescript
const {
  filteredProducts,
  loading,
  products,
  // ...
} = useInventory();
```

### 2. onSnapshot se Activa

```
Firestore Collection 'products' → onSnapshot listener
    ↓
Datos iniciales se cargan
    ↓
Estado 'loading' cambia a false
    ↓
Componente renderiza productos
```

### 3. El Listener Continúa Activo

```
[Listener Esperando Cambios]
    ↓
Usuario agrega producto
    ↓
Firestore se actualiza
    ↓
onSnapshot se dispara (automático)
    ↓
setState(newProducts)
    ↓
Componente re-renderiza sin código extra
```

### 4. Cleanup al Desmontar

```
Componente desmonta
    ↓
useEffect cleanup function ejecuta
    ↓
unsubscribe() desactiva listener
    ↓
No hay memory leaks
```

---

## Uso en InventoryView

### Antes (sin hook)
```typescript
// 50+ líneas de código
const [products, setProducts] = useState([]);
const [filteredProducts, setFilteredProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [selectedFilter, setSelectedFilter] = useState('Todos');

useEffect(() => { loadProducts(); }, []);
useEffect(() => { filterProducts(selectedFilter); }, [products, selectedFilter]);

const loadProducts = async () => { ... };
const filterProducts = (filter) => { ... };

// Llamar loadProducts después de cada acción
await addProduct(data);
loadProducts();  // ← Hay que recargar
```

### Después (con hook)
```typescript
// 1 línea de código
const {
  filteredProducts,
  loading,
  currentFilter,
  filterByType,
  addProduct,
  // ...
} = useInventory();

// Sin loadProducts, todo automático
await addProduct(data);
// onSnapshot actualiza automáticamente
```

---

## Ventajas Clave

### 1. **Escucha en Tiempo Real**
- Sin polling (mejor performance)
- Sin refetch manual
- Sincronización automática

### 2. **Código Más Limpio**
- Lógica centralizada en el hook
- InventoryView solo maneja UI
- Reducción del 24% de código

### 3. **Reutilizable**
```typescript
// Otros componentes pueden usar
const SearchResults = () => {
  const { products, filterByType } = useInventory();
  return <>{products.map(...)}</>;
};

const ProductList = () => {
  const { filteredProducts, loading } = useInventory();
  return <>{filteredProducts.map(...)}</>;
};
```

### 4. **Fácil de Testear**
```typescript
const { addProduct, products } = renderHook(() => useInventory());
await act(async () => {
  await addProduct({...});
});
expect(products).toHaveLength(1);
```

### 5. **Mejor UX**
- Cambios al instante
- Sin retrasos de refetch
- Sin duplicación de datos

---

## Ejemplo de Uso Completo

```typescript
import { useInventory } from '@/hooks';
import { InventoryForm } from '@/components';

export const InventoryView: React.FC = () => {
  // 1. Usar el hook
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

  const [isModalOpen, setIsModalOpen] = useState(false);

  // 2. Handlers simples (sin loadProducts)
  const handleAddClick = () => {
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (productData) => {
    try {
      await addProduct(productData);
      setIsModalOpen(false);
      // No necesita loadProducts(), onSnapshot actualiza
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteProduct = async (item) => {
    if (window.confirm(`Eliminar ${item.name}?`)) {
      try {
        await deleteProduct(item.id);
        // Automático, no necesita refetch
      } catch (error) {
        console.error(error);
      }
    }
  };

  // 3. Render simplificado
  return (
    <div>
      {error && <ErrorBanner>{error}</ErrorBanner>}
      
      {loading ? (
        <Loading />
      ) : (
        <>
          <Pivot
            selectedKey={currentFilter}
            onLinkClick={(item) => {
              filterByType(item?.props.itemKey);
            }}
          >
            {/* Tabs automáticamente sincronizados */}
          </Pivot>
          
          <DetailsList items={filteredProducts} />
          
          <InventoryForm
            isOpen={isModalOpen}
            onSave={handleSaveProduct}
            // ...
          />
        </>
      )}
    </div>
  );
};
```

---

## Testing del Hook

```typescript
import { renderHook, act, waitFor } from '@testing-library/react';
import { useInventory } from '@/hooks';

describe('useInventory', () => {
  it('debe cargar productos al montar', async () => {
    const { result } = renderHook(() => useInventory());
    
    expect(result.current.loading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.products.length).toBeGreaterThan(0);
  });

  it('debe filtrar productos por tipo', async () => {
    const { result } = renderHook(() => useInventory());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    act(() => {
      result.current.filterByType('EQUIPO');
    });
    
    expect(result.current.currentFilter).toBe('EQUIPO');
    expect(result.current.filteredProducts).toEqual(
      result.current.products.filter(p => p.type === 'EQUIPO')
    );
  });

  it('debe agregar un producto', async () => {
    const { result } = renderHook(() => useInventory());
    
    const initialCount = result.current.products.length;
    
    await act(async () => {
      await result.current.addProduct({
        sku: 'TEST-001',
        name: 'Test Product',
        type: 'EQUIPO',
        stock: 10,
        price: 99.99,
        isSaleable: true,
      });
    });
    
    await waitFor(() => {
      expect(result.current.products.length).toBe(initialCount + 1);
    });
  });
});
```

---

## Estructura del Hook

```
useInventory Hook
├── State
│   ├── products: Product[]
│   ├── filteredProducts: Product[]
│   ├── loading: boolean
│   ├── error: string | null
│   └── currentFilter: FilterType
├── Effects
│   ├── useEffect (onSnapshot setup)
│   └── useEffect (filtrado automático)
└── Callbacks
    ├── filterByType()
    ├── addProduct()
    ├── updateProduct()
    └── deleteProduct()
```

---

## Flujo de Operaciones

### Agregar Producto

```
User clicks "Add"
    ↓
Modal abre
    ↓
User completa y clicks "Save"
    ↓
handleSaveProduct() → addProduct(data)
    ↓
inventoryService.addProduct()
    ↓
Firestore actualiza
    ↓
onSnapshot listener se dispara
    ↓
setProducts(newData)
    ↓
useEffect de filtrado corre
    ↓
setFilteredProducts(newFiltered)
    ↓
Component re-renders con nuevo producto
    ↓
Modal se cierra
```

### Cambiar Filtro

```
User clicks Pivot tab "EQUIPO"
    ↓
onLinkClick → filterByType('EQUIPO')
    ↓
setCurrentFilter('EQUIPO')
    ↓
useEffect de filtrado corre
    ↓
products.filter(p => p.type === 'EQUIPO')
    ↓
setFilteredProducts(filtered)
    ↓
Component re-renders con productos filtrados
```

---

## Debugging

Para ver qué está pasando:

```typescript
const hook = useInventory();

useEffect(() => {
  console.log('Products:', hook.products);
  console.log('Filtered:', hook.filteredProducts);
  console.log('Current Filter:', hook.currentFilter);
  console.log('Loading:', hook.loading);
  console.log('Error:', hook.error);
}, [hook.products, hook.filteredProducts, hook.currentFilter, hook.loading, hook.error]);
```

---

## Conclusión

El hook `useInventory`:

✅ Centraliza lógica de datos
✅ Implementa escucha real-time
✅ Simplifica componentes
✅ Permite reutilización
✅ Mejora performance
✅ Sigue best practices React

**Resultado:** Un patrón profesional, escalable y mantenible para la gestión de estado en aplicaciones React modernas.
