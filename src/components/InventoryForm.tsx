import React, { useState, useEffect } from 'react';
import {
  Panel,
  PanelType,
  TextField,
  Dropdown,
  PrimaryButton,
  DefaultButton,
} from '@fluentui/react';
import type { IDropdownOption } from '@fluentui/react';
import type { Product, ProductType, ToolStatus } from '@/firebase';

interface InventoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'>) => void;
  editingProduct?: Product;
  existingSKUs: string[];
}

const productTypeOptions: IDropdownOption[] = [
  { key: 'EQUIPO', text: 'Equipo' },
  { key: 'MATERIAL', text: 'Material' },
  { key: 'HERRAMIENTA', text: 'Herramienta' },
];

const gasTypeOptions: IDropdownOption[] = [
  { key: 'R22', text: 'R22' },
  { key: 'R410A', text: 'R410A' },
  { key: 'R32', text: 'R32' },
];

const toolStatusOptions: IDropdownOption[] = [
  { key: 'DISPONIBLE', text: 'Disponible' },
  { key: 'EN_USO', text: 'En uso' },
  { key: 'TALLER', text: 'Taller' },
];

export const InventoryForm: React.FC<InventoryFormProps> = ({
  isOpen,
  onClose,
  onSave,
  editingProduct,
  existingSKUs,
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
  const [isSaving, setIsSaving] = useState(false);

  // Campos específicos para EQUIPO
  const [brand, setBrand] = useState('');
  const [btu, setBtu] = useState('');
  const [gasType, setGasType] = useState<string>('R22');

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
    setBrand('');
    setBtu('');
    setGasType('R22');
    setErrors({});
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU es requerido';
    } else if (
      existingSKUs.includes(formData.sku) &&
      formData.sku !== editingProduct?.sku
    ) {
      newErrors.sku = 'Este SKU ya existe en el inventario';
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

    if (formData.type === 'EQUIPO') {
      if (!brand.trim()) {
        newErrors.brand = 'Marca es requerida para equipos';
      }
      if (!btu.trim()) {
        newErrors.btu = 'BTU es requerido para equipos';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      const productToSave = { ...formData };

      if (productToSave.type === 'HERRAMIENTA') {
        productToSave.isSaleable = false;
        if (!productToSave.status) {
          productToSave.status = 'DISPONIBLE' as ToolStatus;
        }
      }

      onSave(productToSave);
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
      setErrors({ form: 'Error al guardar el producto' });
    } finally {
      setIsSaving(false);
    }
  };

  const panelHeaderText = editingProduct ? 'Editar Producto' : 'Agregar Producto';

  return (
    <Panel
      isOpen={isOpen}
      onDismiss={() => {
        onClose();
        resetForm();
      }}
      type={PanelType.medium}
      headerText={panelHeaderText}
      closeButtonAriaLabel="Cerrar"
      isFooterAtBottom={true}
      onRenderFooterContent={() => (
        <div className="flex gap-3 justify-end pt-4">
          <DefaultButton
            onClick={() => {
              onClose();
              resetForm();
            }}
            text="Cancelar"
          />
          <PrimaryButton
            onClick={handleSave}
            text={editingProduct ? 'Actualizar' : 'Agregar'}
            disabled={isSaving}
          />
        </div>
      )}
    >
      <div className="space-y-4 pb-20">
        {errors.form && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {errors.form}
          </div>
        )}

        <TextField
          label="SKU"
          value={formData.sku}
          onChange={(_, value) =>
            setFormData({ ...formData, sku: value || '' })
          }
          errorMessage={errors.sku}
          required
          disabled={isSaving}
          placeholder="EQ-001"
        />

        <TextField
          label="Nombre"
          value={formData.name}
          onChange={(_, value) =>
            setFormData({ ...formData, name: value || '' })
          }
          errorMessage={errors.name}
          required
          disabled={isSaving}
          placeholder="Descripción del producto"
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
          disabled={isSaving}
        />

        {formData.type === 'EQUIPO' && (
          <>
            <TextField
              label="Marca"
              value={brand}
              onChange={(_, value) => setBrand(value || '')}
              errorMessage={errors.brand}
              required
              disabled={isSaving}
              placeholder="Ej: LG, Midea, Carrier"
            />

            <TextField
              label="BTU"
              value={btu}
              onChange={(_, value) => setBtu(value || '')}
              errorMessage={errors.btu}
              required
              disabled={isSaving}
              placeholder="Ej: 12000, 18000, 24000"
            />

            <Dropdown
              label="Tipo de Gas"
              selectedKey={gasType}
              onChange={(_, option) => setGasType(option?.key as string)}
              options={gasTypeOptions}
              disabled={isSaving}
            />
          </>
        )}

        <TextField
          label="Stock"
          type="number"
          value={formData.stock.toString()}
          onChange={(_, value) =>
            setFormData({ ...formData, stock: parseInt(value || '0', 10) })
          }
          errorMessage={errors.stock}
          required
          disabled={isSaving}
        />

        {formData.type !== 'HERRAMIENTA' && (
          <TextField
            label="Precio de Venta"
            type="number"
            value={formData.price.toString()}
            onChange={(_, value) =>
              setFormData({
                ...formData,
                price: parseFloat(value || '0'),
              })
            }
            errorMessage={errors.price}
            required
            disabled={isSaving}
            prefix="$"
          />
        )}

        {formData.type === 'HERRAMIENTA' && (
          <>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded text-blue-700 text-sm">
              Las herramientas no son vendibles. El precio se usa solo para
              referencia de valor.
            </div>
            <TextField
              label="Precio de Referencia"
              type="number"
              value={formData.price.toString()}
              onChange={(_, value) =>
                setFormData({
                  ...formData,
                  price: parseFloat(value || '0'),
                })
              }
              errorMessage={errors.price}
              disabled={isSaving}
              prefix="$"
            />

            <Dropdown
              label="Estado Inicial"
              selectedKey={formData.status || 'DISPONIBLE'}
              onChange={(_, option) =>
                setFormData({
                  ...formData,
                  status: option?.key as ToolStatus,
                })
              }
              options={toolStatusOptions}
              required
              disabled={isSaving}
            />
          </>
        )}

        {formData.type !== 'HERRAMIENTA' && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
            <input
              type="checkbox"
              id="isSaleable"
              checked={formData.isSaleable}
              onChange={(e) =>
                setFormData({ ...formData, isSaleable: e.target.checked })
              }
              disabled={isSaving}
              className="w-4 h-4"
            />
            <label htmlFor="isSaleable" className="text-sm cursor-pointer">
              Este producto puede ser vendido
            </label>
          </div>
        )}
      </div>
    </Panel>
  );
};

export default InventoryForm;
