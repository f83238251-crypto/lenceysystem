import React, { useState, useEffect } from 'react';
import {
  DetailsList,
  DetailsListLayoutMode,
  Selection,
  Pivot,
  PivotItem,
  CommandBar,
} from '@fluentui/react';
import type { IColumn, ICommandBarItemProps } from '@fluentui/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { Product, ToolStatus } from '@/firebase';
import { InventoryForm, TableCard, TouchButton } from '@/components';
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

  const [selection] = useState(new Selection());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEditProduct = (item: Product) => {
    setEditingProduct(item);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (item: Product) => {
    if (item.id && window.confirm(`¿Eliminar producto ${item.name}?`)) {
      try {
        await deleteProduct(item.id);
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleStatusChange = async (item: Product, status: ToolStatus) => {
    if (item.id && item.type === 'HERRAMIENTA') {
      try {
        await updateProduct(item.id, {
          ...item,
          status,
        });
      } catch (error) {
        console.error('Error updating tool status:', error);
      }
    }
  };

  const handleSaveProduct = async (productData: Omit<Product, 'id'>) => {
    try {
      if (editingProduct?.id) {
        await updateProduct(editingProduct.id, productData);
      } else {
        await addProduct(productData);
      }
      setIsModalOpen(false);
      setEditingProduct(undefined);
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const commandBarItems: ICommandBarItemProps[] = [
    {
      key: 'add',
      text: 'Agregar Producto',
      ariaLabel: 'Agregar nuevo producto',
      iconProps: {
        iconName: 'Add',
      },
      onClick: handleAddProduct,
    },
  ];

  const columns: IColumn[] = [
    {
      key: 'sku',
      name: 'SKU',
      fieldName: 'sku',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
    },
    {
      key: 'name',
      name: 'Nombre',
      fieldName: 'name',
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
    },
    {
      key: 'type',
      name: 'Tipo',
      fieldName: 'type',
      minWidth: 120,
      maxWidth: 150,
      isResizable: true,
      onRender: (item: Product) => (
        <span className="px-2 py-1 rounded text-xs font-medium" 
          style={{
            backgroundColor: 
              item.type === 'EQUIPO' ? '#D1FAE5' :
              item.type === 'MATERIAL' ? '#E0E7FF' : '#FEE2E2',
            color:
              item.type === 'EQUIPO' ? '#065F46' :
              item.type === 'MATERIAL' ? '#312E81' : '#7F1D1D',
          }}>
          {item.type}
        </span>
      ),
    },
    {
      key: 'stock',
      name: 'Stock',
      fieldName: 'stock',
      minWidth: 80,
      maxWidth: 100,
      isResizable: true,
      onRender: (item: Product) => (
        <span style={{ color: item.stock < 10 ? '#EF4444' : '#1F2937', fontWeight: item.stock < 10 ? '600' : '400' }}>
          {item.stock}
        </span>
      ),
    },
    {
      key: 'price',
      name: 'Precio',
      fieldName: 'price',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
      onRender: (item: Product) => (
        <span style={{ color: '#1F2937' }}>
          {item.type === 'HERRAMIENTA' ? 'N/A' : `$${item.price.toFixed(2)}`}
        </span>
      ),
    },
    {
      key: 'status',
      name: 'Estado',
      minWidth: 120,
      maxWidth: 180,
      isResizable: true,
      onRender: (item: Product) => {
        if (item.type !== 'HERRAMIENTA') {
          return (
            <span style={{ color: '#1F2937' }}>
              {item.isSaleable ? 'Vendible' : 'No vendible'}
            </span>
          );
        }
        return (
          <select
            value={item.status || 'DISPONIBLE'}
            onChange={(e) =>
              handleStatusChange(item, e.target.value as ToolStatus)
            }
            style={{
              padding: '6px 8px',
              border: '1px solid #D1D5DB',
              borderRadius: '4px',
              fontSize: '13px',
              cursor: 'pointer',
              color: '#1F2937',
              backgroundColor: '#FFFFFF',
              fontWeight: '500',
            }}
          >
            <option value="DISPONIBLE">Disponible</option>
            <option value="EN_USO">En uso</option>
            <option value="TALLER">Taller</option>
          </select>
        );
      },
    },
    {
      key: 'actions',
      name: 'Acciones',
      minWidth: 220,
      maxWidth: 300,
      isResizable: false,
      onRender: (item: Product) => (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {item.type === 'HERRAMIENTA' ? (
            <TouchButton
              size="small"
              variant="secondary"
              label="Asignar"
              onClick={() => {
                console.log('Asignar herramienta:', item);
              }}
              title="Asignar herramienta a un usuario"
            />
          ) : item.type === 'EQUIPO' ? (
            <TouchButton
              size="small"
              variant="secondary"
              label="Vender"
              onClick={() => {
                console.log('Vender equipo:', item);
              }}
              title="Crear cotización de venta"
            />
          ) : null}
          <button
            onClick={() => handleEditProduct(item)}
            style={{
              minWidth: '44px',
              minHeight: '44px',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              color: '#005A9E',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF6FF')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="Editar producto"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={() => handleDeleteProduct(item)}
            style={{
              minWidth: '44px',
              minHeight: '44px',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              color: '#DC2626',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="Eliminar producto"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh' }}>
      <header style={{ padding: 'clamp(16px, 4vw, 24px)', borderBottom: '1px solid #E5E7EB' }}>
        <h1 style={{ fontSize: 'clamp(24px, 8vw, 32px)', fontWeight: '600', color: '#1F2937', marginBottom: '8px' }}>
          Inventario
        </h1>
        <p style={{ fontSize: '14px', color: '#6B7280', marginTop: '4px' }}>
          Gestión de productos, equipos, materiales y herramientas
        </p>
      </header>

      <div style={{ padding: 'clamp(16px, 4vw, 24px)' }}>
        <CommandBar items={commandBarItems} />

        {error && (
          <div style={{
            marginBottom: '16px',
            padding: '12px',
            backgroundColor: '#FEE2E2',
            border: '1px solid #FECACA',
            borderRadius: '8px',
            color: '#DC2626',
            fontSize: '14px',
          }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: '24px', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
          <Pivot
            onLinkClick={(item) => {
              if (item?.props.itemKey) {
                filterByType(item.props.itemKey as 'Todos' | 'EQUIPO' | 'MATERIAL' | 'HERRAMIENTA');
              }
            }}
            selectedKey={currentFilter}
            style={{ borderBottom: '1px solid #E5E7EB' }}
          >
            <PivotItem headerText="Todos" itemKey="Todos" />
            <PivotItem headerText="Equipos" itemKey="EQUIPO" />
            <PivotItem headerText="Materiales" itemKey="MATERIAL" />
            <PivotItem headerText="Herramientas" itemKey="HERRAMIENTA" />
          </Pivot>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px' }}>
              <span style={{ color: '#6B7280' }}>Cargando productos...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px' }}>
              <span style={{ color: '#6B7280' }}>
                No hay productos en esta categoría
              </span>
            </div>
          ) : isMobile ? (
            // MOBILE: Mostrar como cards
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredProducts.map((item) => (
                <TableCard
                  key={item.id}
                  title={item.name}
                  subtitle={`${item.type} - SKU: ${item.sku}`}
                  fields={[
                    { label: 'Tipo', value: item.type },
                    ...(item.type === 'HERRAMIENTA' ? [{ label: 'Estado', value: item.status || 'DISPONIBLE' }] : []),
                    ...(item.type !== 'HERRAMIENTA' ? [{ label: 'Precio', value: `$${item.price.toFixed(2)}` }] : []),
                    ...(item.type !== 'HERRAMIENTA' ? [{ label: 'Vendible', value: item.isSaleable ? 'Sí' : 'No' }] : []),
                    { label: 'Stock', value: item.stock?.toString() || 'N/A' },
                  ]}
                  actions={
                    <div style={{ display: 'flex', gap: '8px', width: '100%', flexDirection: 'column' }}>
                      {item.type === 'HERRAMIENTA' && (
                        <TouchButton
                          size="medium"
                          variant="secondary"
                          label="Asignar Herramienta"
                          onClick={() => console.log('Asignar herramienta:', item)}
                          fullWidth
                        />
                      )}
                      {item.type === 'EQUIPO' && (
                        <TouchButton
                          size="medium"
                          variant="secondary"
                          label="Vender"
                          onClick={() => console.log('Vender equipo:', item)}
                          fullWidth
                        />
                      )}
                      <TouchButton
                        size="medium"
                        variant="ghost"
                        label="Editar"
                        onClick={() => handleEditProduct(item)}
                        fullWidth
                      />
                      <TouchButton
                        size="medium"
                        variant="danger"
                        label="Eliminar"
                        onClick={() => handleDeleteProduct(item)}
                        fullWidth
                      />
                    </div>
                  }
                />
              ))}
            </div>
          ) : (
            // DESKTOP: Mostrar como tabla
            <DetailsList
              items={filteredProducts}
              columns={columns}
              setKey="set-items"
              layoutMode={DetailsListLayoutMode.justified}
              selection={selection}
              selectionPreservedOnEmptyClick
              ariaLabelForSelectAllCheckbox="Toggle selection for all items"
              ariaLabelForSelectionColumn="Toggle selection"
              checkButtonAriaLabel="select for bulk actions"
              styles={{
                root: {
                  fontSize: '14px',
                },
                headerWrapper: {
                  backgroundColor: '#F9F9F9',
                  borderBottom: '1px solid #E5E7EB',
                },
                contentWrapper: {
                  minHeight: '400px',
                },
              }}
            />
          )}
        </div>

        <div style={{ marginTop: '24px', fontSize: '14px', color: '#6B7280' }}>
          Total de productos: <strong style={{ color: '#1F2937' }}>{filteredProducts.length}</strong>
        </div>
      </div>

      <InventoryForm
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(undefined);
        }}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
        existingSKUs={products.map((p) => p.sku)}
      />
    </div>
  );
};

export default InventoryView;
