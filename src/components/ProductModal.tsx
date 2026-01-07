import React, { useState, useEffect } from 'react';
import { Modal, TextField, Dropdown, Toggle } from '@fluentui/react';
import type { IDropdownOption } from '@fluentui/react';
import type { Product, ProductType, ToolStatus } from '@/firebase';
import { Button } from './Button';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'>) => void;
  editingProduct?: Product;
}

const productTypeOptions: IDropdownOption[] = [
  { key: 'EQUIPO', text: 'Equipo' },
  { key: 'MATERIAL', text: 'Material' },
  { key: 'HERRAMIENTA', text: 'Herramienta' },
];

const toolStatusOptions: IDropdownOption[] = [
  { key: 'DISPONIBLE', text: 'Disponible' },
  { key: 'EN_USO', text: 'En uso' },
  { key: 'TALLER', text: 'Taller' },
];

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingProduct,
}) => {
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    sku: '',
    name: '',
    type: 'EQUIPO',
    stock: 0,
    price: 0,
    isSaleable: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        sku: editingProduct.sku,
        name: editingProduct.name,
        type: editingProduct.type,
        stock: editingProduct.stock,
        price: editingProduct.price,
        isSaleable: editingProduct.isSaleable,
        status: editingProduct.status,
      });
    } else {
      resetForm();
    }
  }, [editingProduct, isOpen]);

  const resetForm = () => {
    setFormData({
      sku: '',
      name: '',
      type: 'EQUIPO',
      stock: 0,
      price: 0,
      isSaleable: true,
    });
    setErrors({});
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU es requerido';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Nombre es requerido';
    }
    if (formData.stock < 0) {
      newErrors.stock = 'Stock no puede ser negativo';
    }
    if (formData.price < 0) {
      newErrors.price = 'Precio no puede ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const productToSave = { ...formData };
      if (productToSave.type === 'HERRAMIENTA') {
        productToSave.isSaleable = false;
      }
      onSave(productToSave);
      resetForm();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={() => {
        onClose();
        resetForm();
      }}
      styles={{
        main: {
          maxWidth: '500px',
          borderRadius: '8px',
        },
      }}
    >
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-6">
          {editingProduct ? 'Editar Producto' : 'Agregar Producto'}
        </h2>
        <TextField
          label="SKU"
          value={formData.sku}
          onChange={(_, value) =>
            setFormData({ ...formData, sku: value || '' })
          }
          errorMessage={errors.sku}
          required
          className="mb-4"
        />

        <TextField
          label="Nombre"
          value={formData.name}
          onChange={(_, value) =>
            setFormData({ ...formData, name: value || '' })
          }
          errorMessage={errors.name}
          required
          className="mb-4"
        />

        <Dropdown
          label="Tipo"
          selectedKey={formData.type}
          onChange={(_, option) => {
            const newType = option?.key as ProductType;
            setFormData({
              ...formData,
              type: newType,
              isSaleable: newType === 'HERRAMIENTA' ? false : true,
            });
          }}
          options={productTypeOptions}
          required
          className="mb-4"
        />

        <TextField
          label="Stock"
          type="number"
          value={formData.stock.toString()}
          onChange={(_, value) =>
            setFormData({ ...formData, stock: parseInt(value || '0', 10) })
          }
          errorMessage={errors.stock}
          required
          className="mb-4"
        />

        <TextField
          label="Precio"
          type="number"
          value={formData.price.toString()}
          onChange={(_, value) =>
            setFormData({ ...formData, price: parseFloat(value || '0') })
          }
          errorMessage={errors.price}
          required
          className="mb-4"
        />

        {formData.type === 'HERRAMIENTA' && (
          <Dropdown
            label="Estado de Herramienta"
            selectedKey={formData.status || 'DISPONIBLE'}
            onChange={(_, option) =>
              setFormData({
                ...formData,
                status: option?.key as ToolStatus,
              })
            }
            options={toolStatusOptions}
            className="mb-4"
          />
        )}

        {formData.type !== 'HERRAMIENTA' && (
          <Toggle
            label="Vendible"
            checked={formData.isSaleable}
            onChange={(_, checked) =>
              setFormData({ ...formData, isSaleable: checked || false })
            }
            className="mb-4"
          />
        )}

        <div className="flex gap-3 justify-end pt-4">
          <Button
            variant="secondary"
            onClick={() => {
              onClose();
              resetForm();
            }}
          >
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingProduct ? 'Actualizar' : 'Agregar'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ProductModal;
