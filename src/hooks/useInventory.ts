import { useState, useEffect, useCallback } from 'react';
import { onSnapshot, collection } from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db, inventoryService } from '@/firebase';
import type { Product } from '@/firebase';

type FilterType = 'Todos' | 'EQUIPO' | 'MATERIAL' | 'HERRAMIENTA';

interface UseInventoryReturn {
  products: Product[];
  filteredProducts: Product[];
  loading: boolean;
  error: string | null;
  currentFilter: FilterType;
  filterByType: (type: FilterType) => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

export const useInventory = (): UseInventoryReturn => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentFilter, setCurrentFilter] = useState<FilterType>('Todos');

  // Configurar listener en tiempo real con onSnapshot
  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;

    const setupListener = async () => {
      try {
        setLoading(true);
        setError(null);

        // Referencia a la colección de productos
        const productsRef = collection(db, 'products');

        // Configurar listener en tiempo real
        unsubscribe = onSnapshot(
          productsRef,
          (snapshot) => {
            try {
              const productsData: Product[] = [];

              snapshot.forEach((doc) => {
                productsData.push({
                  id: doc.id,
                  ...(doc.data() as Omit<Product, 'id'>),
                });
              });

              // Ordenar por SKU
              productsData.sort((a, b) => a.sku.localeCompare(b.sku));

              setProducts(productsData);
              setLoading(false);
            } catch (err) {
              const errorMsg =
                err instanceof Error ? err.message : 'Error desconocido';
              setError(`Error al procesar productos: ${errorMsg}`);
              setLoading(false);
            }
          },
          (err) => {
            const errorMsg =
              err instanceof Error ? err.message : 'Error desconocido';
            setError(`Error al conectar con Firebase: ${errorMsg}`);
            setLoading(false);
          }
        );
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
        setError(`Error inicializando listener: ${errorMsg}`);
        setLoading(false);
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

  // Aplicar filtro cada vez que cambian productos o filtro
  useEffect(() => {
    if (currentFilter === 'Todos') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter((p) => p.type === currentFilter));
    }
  }, [products, currentFilter]);

  // Cambiar filtro
  const filterByType = useCallback((type: FilterType) => {
    setCurrentFilter(type);
  }, []);

  // Agregar producto
  const addProduct = useCallback(
    async (product: Omit<Product, 'id'>) => {
      try {
        setError(null);
        await inventoryService.addProduct(product);
        // onSnapshot actualizará automáticamente los productos
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
        setError(`Error al agregar producto: ${errorMsg}`);
        throw err;
      }
    },
    []
  );

  // Actualizar producto
  const updateProduct = useCallback(
    async (id: string, product: Omit<Product, 'id'>) => {
      try {
        setError(null);
        await inventoryService.updateProduct(id, product);
        // onSnapshot actualizará automáticamente los productos
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
        setError(`Error al actualizar producto: ${errorMsg}`);
        throw err;
      }
    },
    []
  );

  // Eliminar producto
  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await inventoryService.deleteProduct(id);
        // onSnapshot actualizará automáticamente los productos
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
        setError(`Error al eliminar producto: ${errorMsg}`);
        throw err;
      }
    },
    []
  );

  return {
    products,
    filteredProducts,
    loading,
    error,
    currentFilter,
    filterByType,
    addProduct,
    updateProduct,
    deleteProduct,
  };
};

export default useInventory;
