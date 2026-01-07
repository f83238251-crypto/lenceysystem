import React, { useState, useEffect } from 'react';
import {
  DetailsList,
  DetailsListLayoutMode,
  Selection,
  Panel,
  PanelType,
  CommandBar,
  TextField,
  Separator,
} from '@fluentui/react';
import type { IColumn, ICommandBarItemProps } from '@fluentui/react';
import { Trash2, MapPin, Phone, Mail } from 'lucide-react';
import type { Customer, InstalledEquipment } from '@/firebase';
import { useCustomers } from '@/hooks';
import { TableCard, TouchButton } from '@/components';
import { useAuth } from '../hooks/useAuth'; // Importando hook de autenticación

export const ClientsView: React.FC = () => {
  const {
    customers,
    loading,
    error,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCustomers();

  const { user: currentUser } = useAuth(); // Obteniendo usuario actual

  const [selection] = useState(new Selection());
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>();
  const [selectedCustomerForDetails, setSelectedCustomerForDetails] = useState<Customer | undefined>();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [formData, setFormData] = useState({
    companyName: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const resetForm = () => {
    setFormData({
      companyName: '',
      phone: '',
      email: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
    });
    setEditingCustomer(undefined);
  };

  const openFormPanel = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        companyName: customer.companyName,
        phone: customer.primaryContacts[0]?.phone || '',
        email: customer.primaryContacts[0]?.email || '',
        street: customer.installationAddress.street,
        city: customer.installationAddress.city,
        state: customer.installationAddress.state,
        zipCode: customer.installationAddress.zipCode,
      });
    } else {
      resetForm();
    }
    setIsPanelOpen(true);
  };

  const handleSaveClient = async () => {
    if (!formData.companyName || !formData.email || !formData.phone) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    try {
      if (editingCustomer?.id) {
        await updateCustomer(editingCustomer.id, {
          companyName: formData.companyName,
          installationAddress: {
            ...editingCustomer.installationAddress,
            street: formData.street,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
          },
          primaryContacts: [
            {
              name: formData.companyName,
              email: formData.email,
              phone: formData.phone,
              role: 'Contacto Principal',
            },
          ],
        });
      } else {
        // Generar RFC simplificado para demostración
        const simpleRFC = formData.companyName
          .substring(0, 3)
          .toUpperCase() + Math.random().toString(36).substring(2, 9).toUpperCase();

        await addCustomer({
          companyName: formData.companyName,
          rfc: simpleRFC,
          installationAddress: {
            street: formData.street,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: 'México',
          },
          primaryContacts: [
            {
              name: formData.companyName,
              email: formData.email,
              phone: formData.phone,
              role: 'Contacto Principal',
            },
          ],
          installedEquipments: [],
        });
      }

      setIsPanelOpen(false);
      resetForm();
    } catch (err) {
      console.error('Error al guardar cliente:', err);
      alert('Error al guardar el cliente');
    }
  };

  const handleDeleteClient = async (customer: Customer) => {
    if (customer.id && window.confirm(`¿Eliminar cliente ${customer.companyName}?`)) {
      try {
        if (!currentUser || !currentUser.uid) {
          alert('Usuario no autenticado. No se puede eliminar el cliente.');
          return;
        }

        await deleteCustomer(customer.id, currentUser.uid); // Usando UID del usuario
      } catch (error) {
        console.error('Error al eliminar cliente:', error);
      }
    }
  };

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomerForDetails(customer);
    setIsDetailsOpen(true);
  };

  const commandBarItems: ICommandBarItemProps[] = [
    {
      key: 'addClient',
      text: 'Agregar Cliente',
      ariaLabel: 'Agregar nuevo cliente',
      iconProps: { iconName: 'Add' },
      onClick: () => openFormPanel(),
    },
  ];

  const columns: IColumn[] = [
    {
      key: 'companyName',
      name: 'Empresa',
      fieldName: 'companyName',
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
      onRender: (item: Customer) => (
        <span style={{ color: '#1F2937', fontWeight: '500' }}>
          {item.companyName}
        </span>
      ),
    },
    {
      key: 'contact',
      name: 'Contacto',
      minWidth: 180,
      maxWidth: 220,
      isResizable: true,
      onRender: (item: Customer) => (
        <span style={{ color: '#1F2937' }}>
          {item.primaryContacts[0]?.name || 'N/A'}
        </span>
      ),
    },
    {
      key: 'phone',
      name: 'Teléfono',
      minWidth: 140,
      maxWidth: 180,
      isResizable: true,
      onRender: (item: Customer) => (
        <span style={{ color: '#1F2937' }}>
          {item.primaryContacts[0]?.phone || 'N/A'}
        </span>
      ),
    },
    {
      key: 'email',
      name: 'Correo',
      minWidth: 180,
      maxWidth: 250,
      isResizable: true,
      onRender: (item: Customer) => (
        <span style={{ color: '#1F2937', fontSize: '13px' }}>
          {item.primaryContacts[0]?.email || 'N/A'}
        </span>
      ),
    },
    {
      key: 'city',
      name: 'Ubicación',
      minWidth: 140,
      maxWidth: 180,
      isResizable: true,
      onRender: (item: Customer) => (
        <span style={{ color: '#1F2937' }}>
          {item.installationAddress.city}
        </span>
      ),
    },
    {
      key: 'equipments',
      name: 'Equipos',
      minWidth: 100,
      maxWidth: 120,
      isResizable: true,
      onRender: (item: Customer) => (
        <span
          style={{
            color: '#005A9E',
            fontWeight: '600',
            cursor: 'pointer',
          }}
          onClick={() => handleViewDetails(item)}
        >
          {item.installedEquipments.length}
        </span>
      ),
    },
    {
      key: 'actions',
      name: 'Acciones',
      minWidth: 180,
      maxWidth: 220,
      isResizable: false,
      onRender: (item: Customer) => (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <TouchButton
            size="small"
            variant="ghost"
            label="Editar"
            onClick={() => openFormPanel(item)}
            title="Editar cliente"
          />
          <button
            onClick={() => handleDeleteClient(item)}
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
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="Eliminar cliente"
          >
            <Trash2 size={18} style={{ color: '#DC2626' }} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh' }}>
      <header style={{ padding: 'clamp(16px, 4vw, 24px)', borderBottom: '1px solid #E5E7EB' }}>
        <h1 style={{ fontSize: 'clamp(24px, 8vw, 32px)', fontWeight: '600', color: '#1F2937', marginBottom: '8px' }}>
          Clientes
        </h1>
        <p style={{ fontSize: '14px', color: '#6B7280', marginTop: '4px' }}>
          Gestión de clientes e instalaciones de aires acondicionados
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
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px' }}>
              <span style={{ color: '#6B7280' }}>Cargando clientes...</span>
            </div>
          ) : customers.length === 0 ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px' }}>
              <span style={{ color: '#6B7280' }}>
                No hay clientes registrados
              </span>
            </div>
          ) : isMobile ? (
            // MOBILE: Mostrar como cards
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {customers.map((customer) => (
                <TableCard
                  key={customer.id}
                  title={customer.companyName}
                  subtitle={customer.primaryContacts[0]?.name || 'Contacto'}
                  fields={[
                    { label: 'Teléfono', value: customer.primaryContacts[0]?.phone || 'N/A' },
                    { label: 'Correo', value: customer.primaryContacts[0]?.email || 'N/A' },
                    { label: 'Ubicación', value: customer.installationAddress.city },
                    { label: 'Equipos', value: customer.installedEquipments.length.toString() },
                  ]}
                  actions={
                    <div style={{ display: 'flex', gap: '8px', width: '100%', flexDirection: 'column' }}>
                      <TouchButton
                        size="medium"
                        variant="secondary"
                        label="Ver Equipos"
                        onClick={() => handleViewDetails(customer)}
                        fullWidth
                      />
                      <TouchButton
                        size="medium"
                        variant="ghost"
                        label="Editar"
                        onClick={() => openFormPanel(customer)}
                        fullWidth
                      />
                      <TouchButton
                        size="medium"
                        variant="danger"
                        label="Eliminar"
                        onClick={() => handleDeleteClient(customer)}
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
              items={customers}
              columns={columns}
              setKey="set-clients"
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

        <div style={{ marginTop: '24px', fontSize: '14px', color: '#6B7280' }}>
          Total de clientes: <strong style={{ color: '#1F2937' }}>{customers.length}</strong>
        </div>
      </div>

      {/* Panel Lateral para Formulario */}
      <Panel
        isOpen={isPanelOpen}
        onDismiss={() => {
          setIsPanelOpen(false);
          resetForm();
        }}
        type={isMobile ? PanelType.smallFixedFar : PanelType.medium}
        headerText={editingCustomer ? 'Editar Cliente' : 'Agregar Cliente'}
        closeButtonAriaLabel="Cerrar"
        styles={{
          content: {
            padding: 'clamp(16px, 4vw, 24px)',
          },
          header: {
            paddingBottom: '16px',
            borderBottom: '1px solid #E5E7EB',
          },
        }}
      >
        <div style={{ marginTop: '24px' }}>
          <TextField
            label="Nombre de Empresa"
            value={formData.companyName}
            onChange={(_, value) =>
              setFormData({ ...formData, companyName: value || '' })
            }
            required
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <TextField
            label="Teléfono"
            value={formData.phone}
            onChange={(_, value) =>
              setFormData({ ...formData, phone: value || '' })
            }
            required
            type="tel"
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <TextField
            label="Correo Electrónico"
            value={formData.email}
            onChange={(_, value) =>
              setFormData({ ...formData, email: value || '' })
            }
            required
            type="email"
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <Separator styles={{ root: { marginBottom: '20px' } }} />

          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ color: '#1F2937', fontWeight: '600', marginBottom: '12px' }}>
              Dirección de Instalación
            </h3>
          </div>

          <TextField
            label="Calle"
            value={formData.street}
            onChange={(_, value) =>
              setFormData({ ...formData, street: value || '' })
            }
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <TextField
            label="Ciudad"
            value={formData.city}
            onChange={(_, value) =>
              setFormData({ ...formData, city: value || '' })
            }
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <TextField
            label="Estado"
            value={formData.state}
            onChange={(_, value) =>
              setFormData({ ...formData, state: value || '' })
            }
            styles={{
              root: { marginBottom: '16px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <TextField
            label="Código Postal"
            value={formData.zipCode}
            onChange={(_, value) =>
              setFormData({ ...formData, zipCode: value || '' })
            }
            styles={{
              root: { marginBottom: '24px' },
              fieldGroup: {
                borderColor: '#D1D5DB',
              },
            }}
          />

          <div className="flex gap-3 justify-end pt-4 border-t" style={{ borderColor: '#E5E7EB' }}>
            <TouchButton
              size="medium"
              variant="secondary"
              label="Cancelar"
              onClick={() => {
                setIsPanelOpen(false);
                resetForm();
              }}
              fullWidth={isMobile}
            />
            <TouchButton
              size="medium"
              variant="primary"
              label={editingCustomer ? 'Actualizar' : 'Agregar'}
              onClick={handleSaveClient}
              fullWidth={isMobile}
            />
          </div>
        </div>
      </Panel>

      {/* Panel Lateral para Detalles de Equipos Instalados */}
      <Panel
        isOpen={isDetailsOpen}
        onDismiss={() => setIsDetailsOpen(false)}
        type={isMobile ? PanelType.smallFixedFar : PanelType.medium}
        headerText={`Equipos Instalados - ${selectedCustomerForDetails?.companyName}`}
        closeButtonAriaLabel="Cerrar"
        styles={{
          content: {
            padding: 'clamp(16px, 4vw, 24px)',
          },
          header: {
            paddingBottom: '16px',
            borderBottom: '1px solid #E5E7EB',
          },
        }}
      >
        {selectedCustomerForDetails && (
          <div>
            {/* Información del Cliente */}
            <div style={{ marginBottom: '24px', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '6px' }}>
              <h3 style={{ color: '#1F2937', fontWeight: '600', marginBottom: '12px' }}>
                Información del Cliente
              </h3>
              
              <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={16} style={{ color: '#005A9E' }} />
                <span style={{ color: '#1F2937' }}>
                  {selectedCustomerForDetails.primaryContacts[0]?.phone || 'N/A'}
                </span>
              </div>

              <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={16} style={{ color: '#005A9E' }} />
                <span style={{ color: '#1F2937' }}>
                  {selectedCustomerForDetails.primaryContacts[0]?.email || 'N/A'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin size={16} style={{ color: '#005A9E', marginTop: '2px' }} />
                <span style={{ color: '#1F2937' }}>
                  {selectedCustomerForDetails.installationAddress.street}
                  <br />
                  {selectedCustomerForDetails.installationAddress.city}, {selectedCustomerForDetails.installationAddress.state} {selectedCustomerForDetails.installationAddress.zipCode}
                </span>
              </div>
            </div>

            <Separator styles={{ root: { marginBottom: '20px' } }} />

            {/* Lista de Equipos */}
            <div>
              <h3 style={{ color: '#1F2937', fontWeight: '600', marginBottom: '16px' }}>
                Aires Acondicionados Instalados
              </h3>

              {selectedCustomerForDetails.installedEquipments.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#F9F9F9', borderRadius: '6px' }}>
                  <p style={{ color: '#6B7280', marginBottom: '12px' }}>
                    No hay equipos instalados en este cliente
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {selectedCustomerForDetails.installedEquipments.map((equipment: InstalledEquipment, index: number) => (
                    <div
                      key={index}
                      style={{
                        padding: '12px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '6px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <p style={{ color: '#1F2937', fontWeight: '600', marginBottom: '8px' }}>
                        {equipment.productName}
                      </p>
                      <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '4px' }}>
                        Cantidad: {equipment.quantity}
                      </p>
                      {equipment.serialNumber && (
                        <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '4px' }}>
                          Serial: {equipment.serialNumber}
                        </p>
                      )}
                      <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '4px' }}>
                        Instalado: {equipment.installationDate.toLocaleDateString('es-MX')}
                      </p>
                      {equipment.nextMaintenanceDate && (
                        <p style={{ color: '#005A9E', fontSize: '13px', fontWeight: '500' }}>
                          Próx. Mantenimiento: {equipment.nextMaintenanceDate.toLocaleDateString('es-MX')}
                        </p>
                      )}
                      {equipment.notes && (
                        <p style={{ color: '#6B7280', fontSize: '13px', marginTop: '8px', fontStyle: 'italic' }}>
                          Notas: {equipment.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
};

export default ClientsView;
