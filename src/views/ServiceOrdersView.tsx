import React, { useState, useMemo, useCallback, useEffect } from 'react';
import type { IColumn } from '@fluentui/react';
import {
  DetailsList,
  SelectionMode,
  Panel,
  PanelType,
  TextField,
  CommandBar,
  MessageBar,
  MessageBarType,
  Checkbox,
  Dialog,
  DialogType,
  DialogFooter,
  Spinner,
  SpinnerSize,
} from '@fluentui/react';
import type { ICommandBarItemProps } from '@fluentui/react';
import { Trash2, Plus, Camera, FileText } from 'lucide-react';
import { useServiceOrders } from '@/hooks/useServiceOrders';
import { serviceOrderService, uploadServicePhoto, deleteServicePhoto, generateServiceOrderPDF } from '@/firebase';
import { TableCard, TouchButton, PhotoUpload, PhotoGallery } from '@/components';
import type { ServiceOrder, ServiceOrderTool, ToolReturnEntry, ServicePhotoEvidence } from '@/firebase/serviceOrderService';

export const ServiceOrdersView: React.FC = () => {
  const { serviceOrders, approvedQuotes, availableTools, loading, error, refreshData } = useServiceOrders();

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<string>('');
  const [assignedTechnician, setAssignedTechnician] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Completion dialog state
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const [selectedOrderForCompletion, setSelectedOrderForCompletion] = useState<ServiceOrder | null>(null);
  const [toolReturns, setToolReturns] = useState<ToolReturnEntry[]>([]);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [servicePhotos, setServicePhotos] = useState<ServicePhotoEvidence[]>([]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handlers for completion flow
  const handleOpenCompletionDialogCallback = useCallback((order: ServiceOrder) => {
    setSelectedOrderForCompletion(order);
    const initialReturns: ToolReturnEntry[] = order.tools.map(tool => ({
      toolId: tool.toolId,
      toolName: tool.toolName,
      returnStatus: 'DISPONIBLE',
      isDamaged: false,
      damageNotes: '',
    }));
    setToolReturns(initialReturns);
    setCompletionError(null);
    setCompletionDialogOpen(true);
  }, []);

  const handleDeleteOrder = useCallback(async (orderId: string) => {
    if (window.confirm('¿Eliminar esta orden de servicio?')) {
      try {
        await serviceOrderService.deleteServiceOrder(orderId);
        await refreshData();
      } catch (err) {
        console.error('Error eliminando orden:', err);
      }
    }
  }, [refreshData]);

  const columns: IColumn[] = useMemo(
    () => [
      {
        key: 'customerId',
        name: 'Cliente',
        fieldName: 'customerName',
        minWidth: 200,
        maxWidth: 250,
        isResizable: true,
      },
      {
        key: 'address',
        name: 'Dirección',
        fieldName: 'customerAddress',
        minWidth: 250,
        maxWidth: 300,
        isResizable: true,
      },
      {
        key: 'technician',
        name: 'Técnico Asignado',
        fieldName: 'assignedTechnician',
        minWidth: 180,
        maxWidth: 220,
        isResizable: true,
      },
      {
        key: 'date',
        name: 'Fecha Programada',
        minWidth: 140,
        maxWidth: 160,
        isResizable: true,
        onRender: (item: ServiceOrder) => {
          const date = new Date(item.scheduledDate);
          return date.toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          });
        },
      },
      {
        key: 'tools',
        name: 'Herramientas',
        minWidth: 150,
        maxWidth: 200,
        isResizable: true,
        onRender: (item: ServiceOrder) => {
          return (
            <div className="text-sm text-gray-600">
              {item.tools.length} herramienta{item.tools.length !== 1 ? 's' : ''}
            </div>
          );
        },
      },
      {
        key: 'status',
        name: 'Estado',
        minWidth: 140,
        maxWidth: 160,
        isResizable: true,
        onRender: (item: ServiceOrder) => {
          const statusColors: Record<string, string> = {
            'PLANEADA': '#3B82F6',
            'EN_EJECUCIÓN': '#F59E0B',
            'COMPLETADA': '#10B981',
            'CANCELADA': '#EF4444',
          };
          return (
            <div
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '20px',
                backgroundColor: statusColors[item.status] || '#9CA3AF',
                color: 'white',
                fontSize: '12px',
                fontWeight: '500',
              }}
            >
              {item.status}
            </div>
          );
        },
      },
      {
        key: 'evidences',
        name: 'Evidencias',
        minWidth: 120,
        maxWidth: 200,
        isResizable: true,
        onRender: (item: ServiceOrder) => {
          if (!item.evidences || item.evidences.length === 0) {
            return (
              <span style={{ color: '#9CA3AF', fontSize: '12px' }}>
                —
              </span>
            );
          }
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Camera size={14} style={{ color: '#005A9E' }} />
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#005A9E' }}>
                {item.evidences.length}/3
              </span>
            </div>
          );
        },
      },
      {
        key: 'actions',
        name: 'Acciones',
        minWidth: 180,
        maxWidth: 220,
        isResizable: true,
        onRender: (item: ServiceOrder) => (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => {
                try {
                  generateServiceOrderPDF(item);
                } catch (error) {
                  console.error('Error generando PDF:', error);
                  alert('Error al generar el PDF. Por favor intente de nuevo.');
                }
              }}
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
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF6FF')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              title="Descargar PDF"
            >
              <FileText size={18} style={{ color: '#005A9E' }} />
            </button>
            {item.status === 'EN_EJECUCIÓN' && (
              <TouchButton
                size="medium"
                variant="primary"
                label="Finalizar"
                onClick={() => handleOpenCompletionDialogCallback(item)}
                title="Completar orden y devolver herramientas"
              />
            )}
            <button
              onClick={() => handleDeleteOrder(item.id || '')}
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
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              title="Eliminar orden"
            >
              <Trash2 size={18} style={{ color: '#DC2626' }} />
            </button>
          </div>
        ),
      },
    ],
    [handleOpenCompletionDialogCallback, handleDeleteOrder]
  );

  const handleOpenPanel = () => {
    setSelectedQuote('');
    setAssignedTechnician('');
    setScheduledDate('');
    setSelectedTools([]);
    setFormError(null);
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
    setFormError(null);
  };

  const handleCloseCompletionDialog = () => {
    setCompletionDialogOpen(false);
    setSelectedOrderForCompletion(null);
    setToolReturns([]);
    setCompletionError(null);
    setServicePhotos([]);
    setUploadingPhotos(false);
  };

  const handlePhotoSelect = async (file: File) => {
    if (!selectedOrderForCompletion) {
      setCompletionError('No hay orden seleccionada');
      return;
    }

    if (servicePhotos.length >= 3) {
      setCompletionError('Máximo 3 fotos permitidas');
      return;
    }

    setUploadingPhotos(true);
    try {
      const photoEvidence = await uploadServicePhoto(
        selectedOrderForCompletion.customerId,
        selectedOrderForCompletion.id || '',
        file
      );
      setServicePhotos(prev => [...prev, photoEvidence]);
      setCompletionError(null);
    } catch (err) {
      setCompletionError(err instanceof Error ? err.message : 'Error al subir la foto');
      console.error('Error uploading photo:', err);
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handlePhotoRemove = async (fileName: string) => {
    if (!selectedOrderForCompletion) return;

    try {
      await deleteServicePhoto(
        selectedOrderForCompletion.customerId,
        selectedOrderForCompletion.id || '',
        fileName
      );
      setServicePhotos(prev => prev.filter(p => p.fileName !== fileName));
    } catch (err) {
      setCompletionError(err instanceof Error ? err.message : 'Error al eliminar la foto');
      console.error('Error deleting photo:', err);
    }
  };

  const handleToggleToolDamage = (toolId: string, isDamaged: boolean) => {
    setToolReturns(prev =>
      prev.map(tool =>
        tool.toolId === toolId
          ? {
              ...tool,
              isDamaged,
              returnStatus: isDamaged ? 'TALLER' : 'DISPONIBLE',
            }
          : tool
      )
    );
  };

  const handleSetDamageNotes = (toolId: string, notes: string) => {
    setToolReturns(prev =>
      prev.map(tool =>
        tool.toolId === toolId
          ? { ...tool, damageNotes: notes }
          : tool
      )
    );
  };

  const handleCompleteOrder = async () => {
    try {
      if (!selectedOrderForCompletion) {
        setCompletionError('No hay orden seleccionada');
        return;
      }

      // Validate all tools have return status
      if (toolReturns.some(t => !t.returnStatus)) {
        setCompletionError('Debes indicar el estado de devolución de todas las herramientas');
        return;
      }

      await serviceOrderService.completeServiceOrder(
        selectedOrderForCompletion.id || '',
        toolReturns,
        servicePhotos
      );

      await refreshData();
      handleCloseCompletionDialog();
    } catch (err) {
      setCompletionError(err instanceof Error ? err.message : 'Error al completar la orden');
      console.error('Error:', err);
    }
  };

  const handleToggleTool = (toolId: string) => {
    setSelectedTools(prev =>
      prev.includes(toolId)
        ? prev.filter(id => id !== toolId)
        : [...prev, toolId]
    );
  };

  const handleCreateOrder = async () => {
    // Validate
    if (!selectedQuote) {
      setFormError('Selecciona una cotización aprobada');
      return;
    }
    if (!assignedTechnician.trim()) {
      setFormError('Ingresa el nombre del técnico');
      return;
    }
    if (!scheduledDate) {
      setFormError('Selecciona una fecha programada');
      return;
    }
    if (selectedTools.length === 0) {
      setFormError('Selecciona al menos una herramienta');
      return;
    }

    try {
      const quote = approvedQuotes.find(q => q.id === selectedQuote);
      if (!quote) {
        throw new Error('Cotización no encontrada');
      }

      const selectedToolObjects: ServiceOrderTool[] = selectedTools.map(toolId => {
        const tool = availableTools.find(t => t.id === toolId);
        return {
          toolId,
          toolName: tool?.name || 'Desconocida',
          toolType: tool?.type || '',
          previousStatus: 'DISPONIBLE',
        };
      });

      const newOrder: Omit<ServiceOrder, 'id'> = {
        quoteId: quote.id || '',
        customerId: quote.customerId,
        customerName: quote.customerName,
        customerAddress: quote.customerName, // TODO: Get from customer doc
        assignedTechnician,
        scheduledDate: new Date(scheduledDate),
        tools: selectedToolObjects,
        status: 'PLANEADA',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await serviceOrderService.createServiceOrder(newOrder);
      await refreshData();
      handleClosePanel();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al crear la orden');
      console.error('Error:', err);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 'max(1rem, 4vw)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
            <Plus size={24} />
          </div>
          <p style={{ marginTop: '16px', color: '#9CA3AF' }}>Cargando órdenes de servicio...</p>
        </div>
      </div>
    );
  }

  const commandBarItems: ICommandBarItemProps[] = [
    {
      key: 'new',
      text: 'Nueva Orden',
      iconProps: { iconName: 'Add' },
      onClick: handleOpenPanel,
    },
  ];

  return (
    <div style={{ padding: 'clamp(16px, 4vw, 24px)' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: 'clamp(24px, 8vw, 32px)', fontWeight: 'bold', color: '#1F2937', marginBottom: '8px' }}>
          Órdenes de Servicio
        </h1>
        <p style={{ color: '#9CA3AF', fontSize: '16px' }}>
          Gestión de órdenes y asignación de herramientas a técnicos
        </p>
      </div>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} style={{ marginBottom: '24px' }}>
          {error}
        </MessageBar>
      )}

      <div style={{ marginBottom: '16px' }}>
        <CommandBar items={commandBarItems} />
      </div>

      {serviceOrders.length === 0 && !error && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px',
          backgroundColor: '#F9FAFB',
          borderRadius: '8px',
        }}>
          <Plus size={48} style={{ color: '#D1D5DB', marginBottom: '16px' }} />
          <p style={{ color: '#9CA3AF', fontSize: '18px' }}>No hay órdenes de servicio</p>
          <p style={{ color: '#9CA3AF', fontSize: '14px' }}>Crea una nueva orden para empezar</p>
        </div>
      )}

      {serviceOrders.length > 0 && isMobile && (
        // MOBILE: Mostrar como cards
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {serviceOrders.map((order, index) => (
            <div key={order.id || index} style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: 'clamp(12px, 3vw, 16px)',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
            }}>
              <TableCard
                title={order.customerName}
                subtitle={order.assignedTechnician}
                isOverdue={order.status === 'CANCELADA'}
                fields={[
                  { label: 'Dirección', value: order.customerAddress || 'N/A' },
                  { label: 'Fecha Programada', value: new Date(order.scheduledDate).toLocaleDateString('es-MX') },
                  { label: 'Herramientas', value: `${order.tools.length} unidades` },
                  { label: 'Estado', value: order.status },
                ]}
                actions={
                  <div style={{ display: 'flex', gap: '8px', width: '100%', flexDirection: 'column' }}>
                    {order.status === 'EN_EJECUCIÓN' && (
                      <TouchButton
                        size="medium"
                        variant="primary"
                        label="Finalizar Orden"
                        onClick={() => handleOpenCompletionDialogCallback(order)}
                        fullWidth
                      />
                    )}
                    <TouchButton
                      size="medium"
                      variant="secondary"
                      label="Eliminar"
                      onClick={() => handleDeleteOrder(order.id || '')}
                      fullWidth
                    />
                  </div>
                }
              />
              
              {/* Mostrar galería de fotos en móvil */}
              {order.status === 'COMPLETADA' && order.evidences && order.evidences.length > 0 && (
                <div style={{
                  marginTop: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid #E5E7EB',
                }}>
                  <p style={{
                    margin: '0 0 8px 0',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#6B7280',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Evidencias ({order.evidences.length})
                  </p>
                  <PhotoGallery photos={order.evidences} compact maxDisplay={2} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {serviceOrders.length > 0 && !isMobile && (
        // DESKTOP: Mostrar como tabla
        <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
          <DetailsList
            items={serviceOrders}
            columns={columns}
            selectionMode={SelectionMode.none}
            isHeaderVisible={true}
            styles={{
              root: {
                width: '100%',
                selectors: {
                  '.ms-List-row': {
                    borderBottom: '1px solid #e5e7eb',
                  },
                  '.ms-List-row:hover': {
                    backgroundColor: '#f9fafb',
                  },
                },
              },
            }}
          />
        </div>
      )}

      <Panel
        isOpen={isPanelOpen}
        onDismiss={handleClosePanel}
        type={isMobile ? PanelType.smallFixedFar : PanelType.medium}
        headerText="Nueva Orden de Servicio"
        closeButtonAriaLabel="Cerrar"
      >
        <div style={{ padding: 'clamp(16px, 4vw, 24px)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {formError && (
            <MessageBar messageBarType={MessageBarType.error}>
              {formError}
            </MessageBar>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cotización Aprobada
            </label>
            <select
              value={selectedQuote}
              onChange={(e) => setSelectedQuote(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Selecciona una cotización...</option>
              {approvedQuotes.map(quote => (
                <option key={quote.id} value={quote.id}>
                  {quote.customerName} - ${quote.total.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <TextField
            label="Técnico Asignado"
            value={assignedTechnician}
            onChange={(_, value) => setAssignedTechnician(value || '')}
            placeholder="Nombre del técnico"
            required
          />

          <TextField
            label="Fecha Programada"
            type="date"
            value={scheduledDate}
            onChange={(_, value) => setScheduledDate(value || '')}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Herramientas Disponibles
            </label>
            <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-md p-3">
              {availableTools.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay herramientas disponibles</p>
              ) : (
                availableTools.map(tool => (
                  <Checkbox
                    key={tool.id}
                    label={`${tool.name}`}
                    checked={selectedTools.includes(tool.id)}
                    onChange={() => handleToggleTool(tool.id)}
                  />
                ))
              )}
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {selectedTools.length} herramienta{selectedTools.length !== 1 ? 's' : ''} seleccionada{selectedTools.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #E5E7EB' }}>
            <TouchButton
              size="medium"
              variant="secondary"
              label="Cancelar"
              onClick={handleClosePanel}
              fullWidth={isMobile}
            />
            <TouchButton
              size="medium"
              variant="primary"
              label="Crear Orden"
              onClick={handleCreateOrder}
              fullWidth={isMobile}
            />
          </div>
        </div>
      </Panel>

      <Dialog
        hidden={!completionDialogOpen}
        onDismiss={handleCloseCompletionDialog}
        dialogContentProps={{
          title: 'Finalizar Orden de Servicio',
          type: DialogType.normal,
        }}
      >
        <div className="space-y-4">
          {completionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">{completionError}</p>
            </div>
          )}

          {selectedOrderForCompletion && (
            <div className="text-sm text-gray-600 pb-3 border-b border-gray-200">
              <p><strong>Orden:</strong> {selectedOrderForCompletion.id}</p>
              <p><strong>Cliente:</strong> {selectedOrderForCompletion.customerName}</p>
              <p><strong>Herramientas a devolver:</strong> {selectedOrderForCompletion.tools.length}</p>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Confirmar devolución de herramientas</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto border border-gray-200 rounded-md p-4">
              {toolReturns.map((tool) => (
                <div key={tool.toolId} className="border-l-4 border-blue-200 pl-4 pb-3">
                  <p className="font-medium text-gray-900">{tool.toolName}</p>
                  
                  <div className="mt-2 space-y-2">
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name={`status-${tool.toolId}`}
                          checked={tool.returnStatus === 'DISPONIBLE' && !tool.isDamaged}
                          onChange={() => handleToggleToolDamage(tool.toolId, false)}
                          className="accent-blue-600"
                        />
                        <span className="text-sm text-gray-700">Devolver en buen estado</span>
                      </label>
                    </div>
                    
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name={`status-${tool.toolId}`}
                          checked={tool.isDamaged}
                          onChange={() => handleToggleToolDamage(tool.toolId, true)}
                          className="accent-red-600"
                        />
                        <span className="text-sm text-gray-700">Devolver dañada (Ir a TALLER)</span>
                      </label>
                    </div>

                    {tool.isDamaged && (
                      <input
                        type="text"
                        placeholder="Describir daño (opcional)"
                        value={tool.damageNotes || ''}
                        onChange={(e) => handleSetDamageNotes(tool.toolId, e.target.value)}
                        className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sección de Evidencias Fotográficas */}
          <div style={{
            marginTop: '24px',
            paddingTop: '24px',
            borderTop: '1px solid #E5E7EB',
          }}>
            {uploadingPhotos && (
              <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Spinner size={SpinnerSize.small} />
                <span style={{ fontSize: '12px', color: '#6B7280' }}>Subiendo foto...</span>
              </div>
            )}
            <PhotoUpload
              onPhotoSelect={handlePhotoSelect}
              onPhotoRemove={handlePhotoRemove}
              photos={servicePhotos}
              isLoading={uploadingPhotos}
              maxPhotos={3}
              disabled={uploadingPhotos}
            />
          </div>
        </div>

        <DialogFooter>
          <TouchButton
            size="medium"
            variant="secondary"
            label="Cancelar"
            onClick={handleCloseCompletionDialog}
          />
          <TouchButton
            size="medium"
            variant="primary"
            label="Confirmar Finalización"
            onClick={handleCompleteOrder}
          />
        </DialogFooter>
      </Dialog>
    </div>
  );
};

export default ServiceOrdersView;
