import React, { useMemo, useState, useEffect } from 'react';
import type { IColumn } from '@fluentui/react';
import {
  DetailsList,
  SelectionMode,
  MessageBar,
  MessageBarType,
} from '@fluentui/react';
import { Mail, Phone, AlertCircle } from 'lucide-react';
import { useMaintenance } from '@/hooks/useMaintenance';
import { TableCard } from '@/components/TableCard';
import { TouchButton } from '@/components/TouchButton';

const DARK_RED = '#991B1B';

export const MaintenanceView: React.FC = () => {
  const { maintenanceList, loading, error } = useMaintenance();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columns: IColumn[] = useMemo(
    () => [
      {
        key: 'customerName',
        name: 'Nombre del Cliente',
        fieldName: 'customerName',
        minWidth: 220,
        maxWidth: 280,
        isResizable: true,
      },
      {
        key: 'equipment',
        name: 'Equipo',
        fieldName: 'equipment.productName',
        minWidth: 200,
        maxWidth: 250,
        isResizable: true,
      },
      {
        key: 'installationDate',
        name: 'Fecha de Instalación',
        minWidth: 180,
        maxWidth: 200,
        isResizable: true,
        onRender: (item: any) => {
          const date = new Date(item.equipment.installationDate.toDate());
          return date.toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
        },
      },
      {
        key: 'nextMaintenance',
        name: 'Fecha de Próximo Mantenimiento',
        minWidth: 200,
        maxWidth: 240,
        isResizable: true,
        onRender: (item: any) => {
          const date = new Date(item.equipment.nextMaintenanceDate.toDate());
          const textColor = item.isOverdue ? DARK_RED : '#1F2937';
          return (
            <span style={{ color: textColor, fontWeight: item.isOverdue ? '600' : '500' }}>
              {date.toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          );
        },
      },
      {
        key: 'actions',
        name: 'Acciones',
        minWidth: 140,
        maxWidth: 160,
        isResizable: true,
        onRender: (item: any) => (
          <div className="flex gap-3">
            {item.phone && (
              <button
                onClick={() => window.location.href = `tel:${item.phone}`}
                style={{
                  minHeight: '44px',
                  minWidth: '44px',
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                }}
                title={`Llamar a ${item.customerName}`}
              >
                <Phone size={20} color="#005A9E" />
              </button>
            )}
            {item.email && (
              <button
                onClick={() => window.location.href = `mailto:${item.email}`}
                style={{
                  minHeight: '44px',
                  minWidth: '44px',
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                }}
                title={`Enviar correo a ${item.email}`}
              >
                <Mail size={20} color="#005A9E" />
              </button>
            )}
          </div>
        ),
      },
    ],
    []
  );

  if (loading) {
    return (
      <div className="p-4 md:p-6 flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin">
            <AlertCircle size={24} />
          </div>
          <p className="mt-4 text-gray-600">Cargando información de mantenimiento...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 'max(1rem, 4vw)' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: 'clamp(24px, 8vw, 32px)', fontWeight: '700', color: '#1F2937', margin: '0 0 8px 0' }}>
          Mantenimiento
        </h1>
        <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>
          Equipos instalados en clientes
        </p>
      </div>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} style={{ marginBottom: '24px' }}>
          {error}
        </MessageBar>
      )}

      {maintenanceList.length === 0 && !error && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '48px',
          paddingBottom: '48px',
          backgroundColor: '#F9FAFB',
          borderRadius: '8px',
        }}>
          <AlertCircle size={48} color="#D1D5DB" style={{ marginBottom: '16px' }} />
          <p style={{ fontSize: '18px', color: '#1F2937', fontWeight: '600', margin: '0 0 8px 0' }}>
            Sin equipos instalados
          </p>
          <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>
            Aún no hay equipos registrados
          </p>
        </div>
      )}

      {maintenanceList.length > 0 && (
        <>
          {/* Desktop Table */}
          {!isMobile && (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
              overflow: 'hidden',
              marginBottom: '24px',
            }}>
              <DetailsList
                items={maintenanceList}
                columns={columns}
                selectionMode={SelectionMode.none}
                isHeaderVisible={true}
                className="w-full"
                styles={{
                  root: {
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

          {/* Mobile Cards */}
          {isMobile && (
            <div>
              {maintenanceList.map((item, index) => {
                const installDate = new Date(item.equipment.installationDate.toDate());
                const nextMainDate = new Date(item.equipment.nextMaintenanceDate.toDate());
                
                return (
                  <TableCard
                    key={index}
                    title={item.customerName}
                    subtitle={item.equipment.productName}
                    isOverdue={item.isOverdue}
                    fields={[
                      {
                        label: 'Instalación',
                        value: installDate.toLocaleDateString('es-MX', {
                          month: 'short',
                          day: 'numeric',
                          year: '2-digit',
                        }),
                      },
                      {
                        label: 'Próximo Mantenimiento',
                        value: (
                          <span style={{ color: item.isOverdue ? DARK_RED : '#1F2937', fontWeight: '600' }}>
                            {nextMainDate.toLocaleDateString('es-MX', {
                              month: 'short',
                              day: 'numeric',
                              year: '2-digit',
                            })}
                          </span>
                        ),
                      },
                    ]}
                    actions={
                      <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                        {item.phone && (
                          <TouchButton
                            size="medium"
                            variant="secondary"
                            onClick={() => window.location.href = `tel:${item.phone}`}
                            icon={<Phone size={18} />}
                            label="Llamar"
                            fullWidth
                          />
                        )}
                        {item.email && (
                          <TouchButton
                            size="medium"
                            variant="secondary"
                            onClick={() => window.location.href = `mailto:${item.email}`}
                            icon={<Mail size={18} />}
                            label="Email"
                            fullWidth
                          />
                        )}
                      </div>
                    }
                  />
                );
              })}
            </div>
          )}

          {/* Summary */}
          <div style={{
            padding: '16px',
            backgroundColor: '#F9FAFB',
            borderRadius: '8px',
            borderTop: `1px solid #E5E7EB`,
            marginTop: '24px',
          }}>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              fontSize: '14px',
              color: '#6B7280',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} color={DARK_RED} />
                <span>
                  <strong>{maintenanceList.filter(m => m.isOverdue).length}</strong> Vencidos
                </span>
              </div>
              <div style={{ width: '1px', height: '20px', backgroundColor: '#E5E7EB' }} />
              <div>
                Total: <strong>{maintenanceList.length}</strong> equipos
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MaintenanceView;
