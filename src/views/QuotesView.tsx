import React, { useState, useMemo } from 'react';
import {
  ComboBox,
  type IComboBoxOption,
  DetailsList,
  DetailsListLayoutMode,
  Selection,
  Panel,
  PanelType,
  CommandBar,
  TextField,
  PrimaryButton,
  DefaultButton,
  Separator,
  Label,
} from '@fluentui/react';
import type { IColumn, ICommandBarItemProps } from '@fluentui/react';
import { Trash2, FileText } from 'lucide-react';
import type { Customer, Product } from '@/firebase';
import { useCustomers } from '@/hooks';
import { inventoryService, quoteService, generateQuotePDF } from '@/firebase';
import type { Quote, QuoteItem, QuoteStatus } from '@/firebase';

export const QuotesView: React.FC = () => {
  const { customers } = useCustomers();

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [taxRate, setTaxRate] = useState(16);
  const [notes, setNotes] = useState('');

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | undefined>();

  const [selection] = useState(new Selection());

  React.useEffect(() => {
    loadProducts();
    loadQuotes();
  }, []);

  const loadProducts = async () => {
    try {
      const allProducts = await inventoryService.getAllProducts();
      // Filtrar solo productos vendibles
      const sellableProducts = allProducts.filter((p) => p.isSaleable);
      setProducts(sellableProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadQuotes = async () => {
    setLoading(true);
    try {
      const allQuotes = await quoteService.getAllQuotes();
      setQuotes(allQuotes);
    } catch (error) {
      console.error('Error loading quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const customerOptions: IComboBoxOption[] = useMemo(
    () =>
      customers.map((customer) => ({
        key: customer.id || '',
        text: `${customer.companyName} - ${customer.installationAddress.city}`,
        data: customer,
      })),
    [customers]
  );

  const productOptions: IComboBoxOption[] = useMemo(
    () =>
      products.map((product) => ({
        key: product.id || '',
        text: `${product.name} (${product.type}) - $${product.price.toFixed(2)}`,
        data: product,
      })),
    [products]
  );

  const handleSelectCustomer = (_event: any, option?: IComboBoxOption) => {
    if (option?.data) {
      setSelectedCustomer(option.data as Customer);
    }
  };

  const handleAddItem = (_event: any, option?: IComboBoxOption) => {
    if (!option?.data) return;

    const product = option.data as Product;
    const existingItem = quoteItems.find((item) => item.productId === product.id);

    if (existingItem) {
      // Incrementar cantidad
      const updatedItems = quoteItems.map((item) =>
        item.productId === product.id
          ? {
              ...item,
              quantity: item.quantity + 1,
              total: Math.round((item.quantity + 1) * item.unitPrice * 100) / 100,
            }
          : item
      );
      setQuoteItems(updatedItems);
    } else {
      // Agregar nuevo item
      const newItem = quoteService.createQuoteItem(
        product.id || '',
        product.name,
        1,
        product.price
      );
      setQuoteItems([...quoteItems, newItem]);
    }
  };

  const handleRemoveItem = (productId: string) => {
    setQuoteItems(quoteItems.filter((item) => item.productId !== productId));
  };

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    const updatedItems = quoteItems.map((item) =>
      item.productId === productId
        ? {
            ...item,
            quantity: newQuantity,
            total: Math.round(newQuantity * item.unitPrice * 100) / 100,
          }
        : item
    );
    setQuoteItems(updatedItems);
  };

  const totals = useMemo(
    () => quoteService.calculateTotals(quoteItems, taxRate),
    [quoteItems, taxRate]
  );

  const handleSaveQuote = async (status: QuoteStatus = 'BORRADOR') => {
    if (!selectedCustomer) {
      alert('Por favor selecciona un cliente');
      return;
    }

    if (quoteItems.length === 0) {
      alert('Por favor agrega al menos un artículo');
      return;
    }

    try {
      if (editingQuote?.id) {
        await quoteService.updateQuote(editingQuote.id, {
          items: quoteItems,
          taxRate,
          notes,
          status,
        });
      } else {
        const newQuoteId = await quoteService.createQuote({
          customerId: selectedCustomer.id || '',
          customerName: selectedCustomer.companyName,
          customerEmail: selectedCustomer.primaryContacts[0]?.email || '',
          items: quoteItems,
          subtotal: totals.subtotal,
          taxRate,
          taxAmount: totals.taxAmount,
          total: totals.total,
          status,
          notes,
        });
        console.log('Quote created:', newQuoteId);
      }

      // Cerrar panel y recargar
      setIsPanelOpen(false);
      resetForm();
      await loadQuotes();
    } catch (error) {
      console.error('Error saving quote:', error);
      alert('Error al guardar la cotización');
    }
  };

  const handleDeleteQuote = async (quote: Quote) => {
    if (quote.id && window.confirm(`¿Eliminar cotización ${quote.id}?`)) {
      try {
        await quoteService.deleteQuote(quote.id);
        await loadQuotes();
      } catch (error) {
        console.error('Error deleting quote:', error);
      }
    }
  };

  const handleEditQuote = (quote: Quote) => {
    setEditingQuote(quote);
    const customer = customers.find((c) => c.id === quote.customerId);
    if (customer) {
      setSelectedCustomer(customer);
    }
    setQuoteItems(quote.items);
    setTaxRate(quote.taxRate);
    setNotes(quote.notes || '');
    setIsPanelOpen(true);
  };

  const resetForm = () => {
    setSelectedCustomer(undefined);
    setQuoteItems([]);
    setTaxRate(16);
    setNotes('');
    setEditingQuote(undefined);
  };

  const commandBarItems: ICommandBarItemProps[] = [
    {
      key: 'newQuote',
      text: 'Nueva Cotización',
      ariaLabel: 'Crear nueva cotización',
      iconProps: { iconName: 'Add' },
      onClick: () => {
        resetForm();
        setIsPanelOpen(true);
      },
    },
  ];

  const quoteColumns: IColumn[] = [
    {
      key: 'id',
      name: 'ID',
      fieldName: 'id',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
      onRender: (item: Quote) => (
        <span style={{ color: '#1F2937', fontFamily: 'monospace', fontSize: '12px' }}>
          {item.id?.substring(0, 8)}...
        </span>
      ),
    },
    {
      key: 'customer',
      name: 'Cliente',
      minWidth: 180,
      maxWidth: 250,
      isResizable: true,
      onRender: (item: Quote) => (
        <span style={{ color: '#1F2937', fontWeight: '500' }}>
          {item.customerName}
        </span>
      ),
    },
    {
      key: 'items',
      name: 'Artículos',
      minWidth: 80,
      maxWidth: 120,
      isResizable: true,
      onRender: (item: Quote) => (
        <span style={{ color: '#1F2937' }}>
          {item.items.length}
        </span>
      ),
    },
    {
      key: 'total',
      name: 'Total',
      minWidth: 120,
      maxWidth: 160,
      isResizable: true,
      onRender: (item: Quote) => (
        <span style={{ color: '#005A9E', fontWeight: '600' }}>
          ${item.total.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      name: 'Estado',
      minWidth: 120,
      maxWidth: 150,
      isResizable: true,
      onRender: (item: Quote) => {
        const statusColors: Record<QuoteStatus, string> = {
          BORRADOR: '#6B7280',
          ENVIADA: '#005A9E',
          APROBADA: '#059669',
        };
        return (
          <span style={{ color: statusColors[item.status], fontWeight: '600' }}>
            {item.status}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      name: 'Fecha',
      minWidth: 120,
      maxWidth: 160,
      isResizable: true,
      onRender: (item: Quote) => (
        <span style={{ color: '#6B7280', fontSize: '13px' }}>
          {item.createdAt?.toLocaleDateString('es-MX') || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      name: 'Acciones',
      minWidth: 180,
      maxWidth: 220,
      isResizable: false,
      onRender: (item: Quote) => (
        <div className="flex gap-2 items-center">
          <button
            onClick={() => {
              try {
                generateQuotePDF(item);
              } catch (error) {
                console.error('Error generando PDF:', error);
                alert('Error al generar el PDF. Por favor intente de nuevo.');
              }
            }}
            className="p-1.5 hover:bg-blue-50 rounded transition-colors"
            style={{ color: '#005A9E' }}
            title="Descargar PDF"
          >
            <FileText size={16} />
          </button>
          <button
            onClick={() => handleEditQuote(item)}
            className="px-3 py-1.5 rounded text-sm font-medium transition-all duration-200"
            style={{
              color: '#005A9E',
              backgroundColor: '#EFF6FF',
              border: '1.5px solid #005A9E',
            }}
            title="Editar cotización"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteQuote(item)}
            className="p-1.5 hover:bg-red-50 rounded transition-colors"
            style={{ color: '#DC2626' }}
            title="Eliminar cotización"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const itemColumns: IColumn[] = [
    {
      key: 'productName',
      name: 'Producto',
      fieldName: 'productName',
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
      onRender: (item: QuoteItem) => (
        <span style={{ color: '#1F2937' }}>{item.productName}</span>
      ),
    },
    {
      key: 'unitPrice',
      name: 'Precio Unit.',
      minWidth: 120,
      maxWidth: 160,
      isResizable: true,
      onRender: (item: QuoteItem) => (
        <span style={{ color: '#1F2937' }}>
          ${item.unitPrice.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'quantity',
      name: 'Cantidad',
      minWidth: 100,
      maxWidth: 140,
      isResizable: true,
      onRender: (item: QuoteItem) => (
        <input
          type="number"
          min="1"
          value={item.quantity}
          onChange={(e) =>
            handleUpdateQuantity(item.productId, parseInt(e.target.value) || 1)
          }
          style={{
            width: '60px',
            padding: '6px 8px',
            border: '1px solid #D1D5DB',
            borderRadius: '4px',
            color: '#1F2937',
          }}
        />
      ),
    },
    {
      key: 'total',
      name: 'Subtotal',
      minWidth: 120,
      maxWidth: 160,
      isResizable: true,
      onRender: (item: QuoteItem) => (
        <span style={{ color: '#005A9E', fontWeight: '600' }}>
          ${item.total.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'actions',
      name: 'Eliminar',
      minWidth: 80,
      maxWidth: 100,
      isResizable: false,
      onRender: (item: QuoteItem) => (
        <button
          onClick={() => handleRemoveItem(item.productId)}
          className="p-1.5 hover:bg-red-50 rounded transition-colors"
          style={{ color: '#DC2626' }}
          title="Remover artículo"
        >
          <Trash2 size={16} />
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>
      <header className="px-6 py-4 border-b" style={{ borderColor: '#E5E7EB' }}>
        <h1 className="text-2xl font-semibold" style={{ color: '#1F2937' }}>
          Cotizaciones
        </h1>
        <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
          Gestión de cotizaciones de venta para clientes
        </p>
      </header>

      <div className="p-6">
        <CommandBar items={commandBarItems} />

        <div className="mt-6 border rounded-lg" style={{ borderColor: '#E5E7EB' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <span style={{ color: '#6B7280' }}>Cargando cotizaciones...</span>
            </div>
          ) : quotes.length === 0 ? (
            <div className="flex items-center justify-center p-12">
              <span style={{ color: '#6B7280' }}>
                No hay cotizaciones registradas
              </span>
            </div>
          ) : (
            <DetailsList
              items={quotes}
              columns={quoteColumns}
              setKey="set-quotes"
              layoutMode={DetailsListLayoutMode.justified}
              selection={selection}
              selectionPreservedOnEmptyClick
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

        <div className="mt-6 text-sm" style={{ color: '#6B7280' }}>
          Total de cotizaciones: <strong style={{ color: '#1F2937' }}>{quotes.length}</strong>
        </div>
      </div>

      {/* Panel Lateral para Crear/Editar Cotización */}
      <Panel
        isOpen={isPanelOpen}
        onDismiss={() => {
          setIsPanelOpen(false);
          resetForm();
        }}
        type={PanelType.large}
        headerText={editingQuote ? 'Editar Cotización' : 'Nueva Cotización'}
        closeButtonAriaLabel="Cerrar"
        styles={{
          content: {
            padding: '24px',
          },
          header: {
            paddingBottom: '16px',
            borderBottom: '1px solid #E5E7EB',
          },
        }}
      >
        <div style={{ marginTop: '24px' }}>
          {/* Sección de Cliente */}
          <div style={{ marginBottom: '24px' }}>
            <Label style={{ marginBottom: '8px', fontWeight: '600', color: '#1F2937' }}>
              Cliente
            </Label>
            <ComboBox
              selectedKey={selectedCustomer?.id || ''}
              options={customerOptions}
              onChange={handleSelectCustomer}
              placeholder="Busca y selecciona un cliente"
              allowFreeform
              autoComplete="on"
              styles={{
                root: { marginBottom: '16px' },
              }}
            />
          </div>

          {/* Sección de Artículos */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#1F2937', fontWeight: '600', marginBottom: '12px' }}>
              Artículos
            </h3>

            {quoteItems.length > 0 && (
              <div
                style={{
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  overflow: 'hidden',
                }}
              >
                <DetailsList
                  items={quoteItems}
                  columns={itemColumns}
                  setKey="set-items"
                  layoutMode={DetailsListLayoutMode.justified}
                  styles={{
                    root: {
                      fontSize: '13px',
                    },
                    headerWrapper: {
                      backgroundColor: '#F9F9F9',
                      borderBottom: '1px solid #E5E7EB',
                    },
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <Label style={{ marginBottom: '8px', color: '#1F2937' }}>
                Agregar Artículo
              </Label>
              <ComboBox
                options={productOptions}
                onChange={handleAddItem}
                placeholder="Busca un producto para agregar"
                allowFreeform
                autoComplete="on"
              />
            </div>

            {quoteItems.length === 0 && (
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#F9F9F9',
                  borderRadius: '6px',
                  color: '#6B7280',
                  textAlign: 'center',
                }}
              >
                No hay artículos. Busca un producto para comenzar.
              </div>
            )}
          </div>

          <Separator styles={{ root: { marginBottom: '20px' } }} />

          {/* Sección de Cálculos */}
          <div style={{ marginBottom: '24px', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '6px' }}>
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6B7280' }}>Subtotal:</span>
              <span style={{ color: '#1F2937', fontWeight: '600' }}>
                ${totals.subtotal.toFixed(2)}
              </span>
            </div>

            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ color: '#6B7280' }}>Impuesto (%):</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                style={{
                  width: '80px',
                  padding: '6px 8px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '4px',
                  color: '#1F2937',
                }}
              />
            </div>

            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6B7280' }}>Monto de Impuesto:</span>
              <span style={{ color: '#1F2937', fontWeight: '600' }}>
                ${totals.taxAmount.toFixed(2)}
              </span>
            </div>

            <div
              style={{
                paddingTop: '12px',
                borderTop: '1px solid #D1D5DB',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ color: '#1F2937', fontWeight: '700', fontSize: '16px' }}>
                Total:
              </span>
              <span style={{ color: '#005A9E', fontWeight: '700', fontSize: '16px' }}>
                ${totals.total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Notas */}
          <TextField
            label="Notas (opcional)"
            value={notes}
            onChange={(_, value) => setNotes(value || '')}
            multiline
            rows={3}
            styles={{
              root: { marginBottom: '24px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          {/* Botones de Acción */}
          <div className="flex gap-3 justify-end pt-4 border-t" style={{ borderColor: '#E5E7EB' }}>
            <DefaultButton
              text="Cancelar"
              onClick={() => {
                setIsPanelOpen(false);
                resetForm();
              }}
            />

            <DefaultButton
              text={editingQuote ? 'Guardar Borrador' : 'Guardar como Borrador'}
              onClick={() => handleSaveQuote('BORRADOR')}
              styles={{
                root: {
                  color: '#005A9E',
                  borderColor: '#005A9E',
                },
                rootHovered: {
                  backgroundColor: '#EFF6FF',
                },
              }}
            />

            <PrimaryButton
              text={editingQuote ? 'Actualizar y Enviar' : 'Crear y Enviar'}
              onClick={() => handleSaveQuote('ENVIADA')}
              styles={{
                root: {
                  backgroundColor: '#005A9E',
                },
                rootHovered: {
                  backgroundColor: '#003D7A',
                },
              }}
            />
          </div>
        </div>
      </Panel>
    </div>
  );
};

export default QuotesView;
