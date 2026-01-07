# useInventory Hook - Ejemplos de Uso

## Ejemplo 1: Uso Básico en InventoryView

```typescript
import { useInventory } from '@/hooks';

export const InventoryView: React.FC = () => {
  // Obtener todo lo necesario en una línea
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

  // Resto del componente...
  
  return (
    <div>
      {loading && <Spinner />}
      {error && <ErrorAlert message={error} />}
      
      <Pivot
        selectedKey={currentFilter}
        onLinkClick={(item) => {
          filterByType(item?.props.itemKey as FilterType);
        }}
      >
        <PivotItem headerText="Todos" itemKey="Todos" />
        <PivotItem headerText="Equipos" itemKey="EQUIPO" />
        {/* ... */}
      </Pivot>
      
      <DetailsList items={filteredProducts} />
    </div>
  );
};
```

---

## Ejemplo 2: Crear Nuevo Componente que Usa el Hook

### SearchProducts Component

```typescript
import { useInventory } from '@/hooks';

interface SearchProductsProps {
  onSelectProduct: (product: Product) => void;
}

export const SearchProducts: React.FC<SearchProductsProps> = ({ 
  onSelectProduct 
}) => {
  const { products, loading } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <input
        type="text"
        placeholder="Buscar por nombre o SKU..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <ul>
          {filtered.map((product) => (
            <li
              key={product.id}
              onClick={() => onSelectProduct(product)}
              style={{ cursor: 'pointer' }}
            >
              {product.sku} - {product.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

---

## Ejemplo 3: Componente para Dashboard

### InventoryStats Component

```typescript
import { useInventory } from '@/hooks';

export const InventoryStats: React.FC = () => {
  const { products, loading } = useInventory();

  if (loading) return <div>Cargando estadísticas...</div>;

  const stats = {
    total: products.length,
    byType: {
      equipos: products.filter((p) => p.type === 'EQUIPO').length,
      materiales: products.filter((p) => p.type === 'MATERIAL').length,
      herramientas: products.filter((p) => p.type === 'HERRAMIENTA').length,
    },
    lowStock: products.filter((p) => p.stock < 10).length,
    totalValue: products.reduce((sum, p) => sum + p.price * p.stock, 0),
  };

  return (
    <div className="stats-grid">
      <StatCard title="Total Productos" value={stats.total} />
      <StatCard title="Equipos" value={stats.byType.equipos} />
      <StatCard title="Materiales" value={stats.byType.materiales} />
      <StatCard title="Herramientas" value={stats.byType.herramientas} />
      <StatCard title="Stock Bajo (<10)" value={stats.lowStock} />
      <StatCard 
        title="Valor Inventario" 
        value={`$${stats.totalValue.toFixed(2)}`}
      />
    </div>
  );
};
```

---

## Ejemplo 4: Operaciones CRUD

### AddProductForm Component

```typescript
import { useInventory } from '@/hooks';

export const AddProductForm: React.FC = () => {
  const { addProduct } = useInventory();
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    sku: '',
    name: '',
    type: 'EQUIPO',
    stock: 0,
    price: 0,
    isSaleable: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      
      await addProduct(formData);
      
      // Éxito
      setFormData({
        sku: '',
        name: '',
        type: 'EQUIPO',
        stock: 0,
        price: 0,
        isSaleable: true,
      });
      
      alert('Producto agregado exitosamente');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      
      <input
        type="text"
        placeholder="SKU"
        value={formData.sku}
        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
        required
      />
      
      {/* Más campos... */}
      
      <button type="submit" disabled={saving}>
        {saving ? 'Guardando...' : 'Agregar Producto'}
      </button>
    </form>
  );
};
```

### UpdateProductForm Component

```typescript
import { useInventory } from '@/hooks';

interface UpdateProductFormProps {
  productId: string;
  initialData: Product;
}

export const UpdateProductForm: React.FC<UpdateProductFormProps> = ({
  productId,
  initialData,
}) => {
  const { updateProduct } = useInventory();
  const [formData, setFormData] = useState(initialData);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      const { id, ...dataWithoutId } = formData;
      await updateProduct(productId, dataWithoutId);
      alert('Producto actualizado');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Campos con formData */}
      <button type="submit" disabled={saving}>
        {saving ? 'Actualizando...' : 'Guardar Cambios'}
      </button>
    </form>
  );
};
```

### DeleteProduct Component

```typescript
import { useInventory } from '@/hooks';

interface DeleteProductProps {
  product: Product;
  onSuccess?: () => void;
}

export const DeleteProduct: React.FC<DeleteProductProps> = ({
  product,
  onSuccess,
}) => {
  const { deleteProduct } = useInventory();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;

    try {
      setDeleting(true);
      if (product.id) {
        await deleteProduct(product.id);
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="btn-danger"
    >
      {deleting ? 'Eliminando...' : 'Eliminar'}
    </button>
  );
};
```

---

## Ejemplo 5: Filtrado Dinámico

### FilteredInventoryList Component

```typescript
import { useInventory } from '@/hooks';

export const FilteredInventoryList: React.FC = () => {
  const {
    filteredProducts,
    products,
    currentFilter,
    filterByType,
    loading,
  } = useInventory();

  const [searchTerm, setSearchTerm] = useState('');

  // Filtrado adicional por búsqueda
  const finalFiltered = filteredProducts.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="filters">
        <input
          type="text"
          placeholder="Buscar..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="tabs">
          <button
            onClick={() => filterByType('Todos')}
            className={currentFilter === 'Todos' ? 'active' : ''}
          >
            Todos ({products.length})
          </button>
          
          <button
            onClick={() => filterByType('EQUIPO')}
            className={currentFilter === 'EQUIPO' ? 'active' : ''}
          >
            Equipos ({products.filter((p) => p.type === 'EQUIPO').length})
          </button>
          
          {/* Más tipos... */}
        </div>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : finalFiltered.length === 0 ? (
        <p>No hay productos</p>
      ) : (
        <ul>
          {finalFiltered.map((product) => (
            <li key={product.id} className="product-item">
              <strong>{product.sku}</strong>
              <span>{product.name}</span>
              <span className="price">${product.price}</span>
              <span className="stock">Stock: {product.stock}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

---

## Ejemplo 6: Hook Personalizado que Usa useInventory

### useSaleableProducts Hook

```typescript
import { useInventory } from '@/hooks';

export const useSaleableProducts = () => {
  const { products, loading, error } = useInventory();

  const saleableProducts = products.filter((p) => p.isSaleable);

  return {
    saleableProducts,
    loading,
    error,
    totalSaleable: saleableProducts.length,
  };
};

// Uso:
export const QuoteSelector: React.FC = () => {
  const { saleableProducts, loading } = useSaleableProducts();

  return (
    <div>
      {loading ? (
        <p>Cargando productos vendibles...</p>
      ) : (
        <select>
          {saleableProducts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.sku} - {p.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};
```

---

## Ejemplo 7: Monitoreo en Tiempo Real

### InventoryMonitor Component

```typescript
import { useInventory } from '@/hooks';
import { useEffect, useState } from 'react';

export const InventoryMonitor: React.FC = () => {
  const { products, loading } = useInventory();
  const [lowStockAlerts, setLowStockAlerts] = useState<Product[]>([]);

  // Monitorear cambios en tiempo real
  useEffect(() => {
    const newLowStock = products.filter((p) => p.stock < 10);
    setLowStockAlerts(newLowStock);
  }, [products]);

  if (loading) return <div>Monitoreando...</div>;

  return (
    <div className="monitor">
      <h2>Alertas de Stock Bajo</h2>
      
      {lowStockAlerts.length === 0 ? (
        <p className="success">✓ Todos los productos con stock suficiente</p>
      ) : (
        <div className="alerts">
          {lowStockAlerts.map((product) => (
            <div key={product.id} className="alert-item">
              <span className="sku">{product.sku}</span>
              <span className="name">{product.name}</span>
              <span className="stock warning">{product.stock} unidades</span>
            </div>
          ))}
        </div>
      )}
      
      <p className="info">
        Última actualización: {new Date().toLocaleTimeString()}
      </p>
    </div>
  );
};
```

---

## Ejemplo 8: Testing del Hook

```typescript
import { renderHook, act, waitFor } from '@testing-library/react';
import { useInventory } from '@/hooks';

describe('useInventory Hook', () => {
  it('debe cargar productos en tiempo real', async () => {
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
    expect(
      result.current.filteredProducts.every((p) => p.type === 'EQUIPO')
    ).toBe(true);
  });

  it('debe agregar un producto', async () => {
    const { result } = renderHook(() => useInventory());

    const newProduct: Omit<Product, 'id'> = {
      sku: 'TEST-001',
      name: 'Test',
      type: 'EQUIPO',
      stock: 1,
      price: 100,
      isSaleable: true,
    };

    await act(async () => {
      await result.current.addProduct(newProduct);
    });

    await waitFor(() => {
      expect(result.current.products).toContainEqual(
        expect.objectContaining(newProduct)
      );
    });
  });
});
```

---

## Notas

- Todos los ejemplos requieren que Firebase esté configurado
- El hook proporciona datos en tiempo real automáticamente
- No necesitas llamar a funciones de recarga manuales
- El hook maneja cleanup automáticamente al desmontar

¡Disfruta usando `useInventory`! 🚀
