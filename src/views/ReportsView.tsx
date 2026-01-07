import React, { useState, useEffect } from 'react';
import { MessageBar, MessageBarType, DetailsList, SelectionMode } from '@fluentui/react';
import type { IColumn } from '@fluentui/react';
import { useReports } from '@/hooks/useReports';
import { TableCard } from '@/components/TableCard';
import { TouchButton } from '@/components/TouchButton';

const cardStyle = {
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
};

export const ReportsView: React.FC = () => {
  const {
    totalSalesThisMonth,
    totalMaintenancesCompleted,
    inventoryValue,
    toolsInRepair,
    lowStockProducts,
    overdueMaintenanceClients,
    loading,
    error,
  } = useReports();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 'max(1rem, 4vw)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#6B7280', fontSize: '16px' }}>Cargando reportes...</p>
        </div>
      </div>
    );
  }

  // Columnas para tabla de bajo stock
  const lowStockColumns: IColumn[] = [
    {
      key: 'name',
      name: 'Producto',
      fieldName: 'name',
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
    },
    {
      key: 'sku',
      name: 'SKU',
      fieldName: 'sku',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
    },
    {
      key: 'type',
      name: 'Tipo',
      fieldName: 'type',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
    },
    {
      key: 'stock',
      name: 'Stock Actual',
      fieldName: 'stock',
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
      onRender: (item) => (
        <div
          style={{
            color: item.stock <= 2 ? '#DC2626' : item.stock <= 5 ? '#EA580C' : '#059669',
            fontWeight: 'bold',
          }}
        >
          {item.stock} unidades
        </div>
      ),
    },
  ];

  // Columnas para tabla de mantenimientos vencidos
  const overdueColumns: IColumn[] = [
    {
      key: 'clientName',
      name: 'Cliente',
      fieldName: 'clientName',
      minWidth: 150,
      maxWidth: 200,
      isResizable: true,
    },
    {
      key: 'clientEmail',
      name: 'Email',
      fieldName: 'clientEmail',
      minWidth: 180,
      maxWidth: 250,
      isResizable: true,
    },
    {
      key: 'clientPhone',
      name: 'Teléfono',
      fieldName: 'clientPhone',
      minWidth: 120,
      maxWidth: 150,
      isResizable: true,
    },
    {
      key: 'equipmentName',
      name: 'Equipo',
      fieldName: 'equipmentName',
      minWidth: 150,
      maxWidth: 200,
      isResizable: true,
    },
    {
      key: 'nextMaintenanceDate',
      name: 'Fecha Próximo Mantenimiento',
      minWidth: 140,
      maxWidth: 180,
      isResizable: true,
      onRender: (item) => (
        <span>{new Date(item.nextMaintenanceDate).toLocaleDateString('es-MX')}</span>
      ),
    },
    {
      key: 'daysOverdue',
      name: 'Días Vencido',
      minWidth: 100,
      maxWidth: 130,
      isResizable: true,
      onRender: (item) => (
        <div style={{ color: '#DC2626', fontWeight: 'bold' }}>
          {item.daysOverdue} días
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen" style={{ fontFamily: 'Segoe UI, sans-serif' }}>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Reportes</h1>
        <p className="text-gray-600 text-lg">Análisis operativo y financiero del sistema</p>
      </div>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} className="mb-6">
          {error}
        </MessageBar>
      )}

      {/* Grid de 4 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* KPI 1: Total Ventas */}
        <div className="bg-white rounded-lg p-8" style={cardStyle}>
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
              Total Ventas del Mes
            </h2>
          </div>
          <div className="mb-4">
            <div className="text-4xl font-bold text-blue-600">
              ${totalSalesThisMonth.toLocaleString('es-MX', { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Basado en cotizaciones aprobadas este mes
            </p>
          </div>
        </div>

        {/* KPI 2: Mantenimientos Realizados */}
        <div className="bg-white rounded-lg p-8" style={cardStyle}>
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
              Mantenimientos Realizados
            </h2>
          </div>
          <div className="mb-4">
            <div className="text-4xl font-bold text-green-600">
              {totalMaintenancesCompleted}
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Órdenes completadas este mes
            </p>
          </div>
        </div>

        {/* KPI 3: Valor Inventario */}
        <div className="bg-white rounded-lg p-8" style={cardStyle}>
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
              Valor Inventario
            </h2>
          </div>
          <div className="mb-4">
            <div className="text-4xl font-bold text-purple-600">
              ${inventoryValue.toLocaleString('es-MX', { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Valor total en bodega (stock × precio)
            </p>
          </div>
        </div>

        {/* KPI 4: Herramientas en Reparación */}
        <div className="bg-white rounded-lg p-8" style={cardStyle}>
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
              En Reparación
            </h2>
          </div>
          <div className="mb-4">
            <div className="text-4xl font-bold text-orange-600">
              {toolsInRepair}
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Herramientas con estado TALLER
            </p>
          </div>
        </div>
      </div>

      {/* Sección: 5 Productos con Menor Stock */}
      <div className="bg-white rounded-lg mb-8" style={{ ...cardStyle, padding: 'clamp(16px, 4vw, 24px)' }}>
        <h2 style={{ fontSize: 'clamp(20px, 6vw, 24px)', fontWeight: 'bold', marginBottom: '16px', color: '#1F2937' }}>
          5 Productos con Menor Stock
        </h2>

        {lowStockProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px' }}>
            <p style={{ color: '#9CA3AF' }}>No hay productos en el inventario</p>
          </div>
        ) : isMobile ? (
          // MOBILE: Mostrar como cards
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {lowStockProducts.map((item, index) => (
              <TableCard
                key={index}
                title={item.name || 'Sin nombre'}
                subtitle={`SKU: ${item.sku || 'N/A'}`}
                isOverdue={item.stock < 5}
                fields={[
                  { label: 'Stock Actual', value: item.stock.toString() },
                  { label: 'Tipo', value: item.type || 'N/A' },
                  { label: 'ID', value: item.id || 'N/A' },
                ]}
              />
            ))}
          </div>
        ) : (
          // DESKTOP: Mostrar como tabla
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflow: 'hidden' }}>
            <DetailsList
              items={lowStockProducts}
              columns={lowStockColumns}
              selectionMode={SelectionMode.none}
              isHeaderVisible={true}
              styles={{
                root: { minWidth: '100%' },
              }}
            />
          </div>
        )}
      </div>

      {/* Sección: Clientes con Mantenimientos Vencidos */}
      <div className="bg-white rounded-lg" style={{ ...cardStyle, padding: 'clamp(16px, 4vw, 24px)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          flexWrap: isMobile ? 'wrap' : 'nowrap',
          gap: '12px',
        }}>
          <h2 style={{ fontSize: 'clamp(20px, 6vw, 24px)', fontWeight: 'bold', color: '#1F2937' }}>
            Clientes con Mantenimientos Vencidos
          </h2>
          {overdueMaintenanceClients.length > 0 && (
            <TouchButton
              size={isMobile ? 'small' : 'medium'}
              variant="primary"
              label="Exportar a CSV"
              onClick={() => {
                const csvContent = [
                  ['Cliente', 'Email', 'Teléfono', 'Equipo', 'Próximo Mantenimiento', 'Días Vencido'],
                  ...overdueMaintenanceClients.map(item => [
                    item.clientName,
                    item.clientEmail,
                    item.clientPhone,
                    item.equipmentName,
                    new Date(item.nextMaintenanceDate).toLocaleDateString('es-MX'),
                    item.daysOverdue.toString(),
                  ]),
                ]
                  .map(row => row.map(cell => `"${cell}"`).join(','))
                  .join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `mantenimientos-vencidos-${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              fullWidth={isMobile}
            />
          )}
        </div>

        {overdueMaintenanceClients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <p style={{ color: '#9CA3AF', fontSize: '18px', marginBottom: '8px' }}>
              No hay clientes con mantenimientos vencidos
            </p>
            <p style={{ color: '#D1D5DB', fontSize: '14px' }}>
              Todos los mantenimientos están al día
            </p>
          </div>
        ) : isMobile ? (
          // MOBILE: Mostrar como cards
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {overdueMaintenanceClients.map((item, index) => (
              <TableCard
                key={index}
                title={item.clientName || 'Sin nombre'}
                subtitle={item.equipmentName || 'Equipo'}
                isOverdue={true}
                fields={[
                  { label: 'Email', value: item.clientEmail || 'N/A' },
                  { label: 'Teléfono', value: item.clientPhone || 'N/A' },
                  { label: 'Próximo Mantenimiento', value: new Date(item.nextMaintenanceDate).toLocaleDateString('es-MX') },
                  { label: 'Días Vencido', value: `${item.daysOverdue} días` },
                ]}
              />
            ))}
          </div>
        ) : (
          // DESKTOP: Mostrar como tabla
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflow: 'hidden' }}>
            <DetailsList
              items={overdueMaintenanceClients}
              columns={overdueColumns}
              selectionMode={SelectionMode.none}
              isHeaderVisible={true}
              styles={{
                root: { minWidth: '100%' },
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsView;
