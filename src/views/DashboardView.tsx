import React from 'react';
import { MessageBar, MessageBarType } from '@fluentui/react';
import { useDashboard } from '@/hooks/useDashboard';

const cardStyle = {
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
};

export const DashboardView: React.FC = () => {
  const { maintenanceAlertsCount, toolsOnSiteCount, toolsOnSiteList, pendingQuotesCount, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 text-lg">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen" style={{ fontFamily: 'Segoe UI, sans-serif' }}>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Panel de Control</h1>
        <p className="text-gray-600 text-lg">Resumen operativo del sistema</p>
      </div>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} className="mb-6">
          {error}
        </MessageBar>
      )}

      {/* Grid de 3 tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Tarjeta 1: Alertas de Mantenimiento */}
        <div
          className="bg-white rounded-lg p-8"
          style={cardStyle}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Alertas de Mantenimiento</h2>
            <p className="text-sm text-gray-600 mt-1">Esta semana</p>
          </div>

          <div className="mb-6">
            <div className="text-5xl font-bold text-blue-600">
              {maintenanceAlertsCount}
            </div>
            <p className="text-gray-600 mt-2">
              {maintenanceAlertsCount === 1 ? 'cliente requiere servicio' : 'clientes requieren servicio'}
            </p>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Basado en fechas de próximo mantenimiento programado
            </p>
          </div>
        </div>

        {/* Tarjeta 2: Herramientas en Sitio */}
        <div
          className="bg-white rounded-lg p-8"
          style={cardStyle}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Herramientas en Sitio</h2>
            <p className="text-sm text-gray-600 mt-1">Actualmente fuera de bodega</p>
          </div>

          <div className="mb-6">
            <div className="text-5xl font-bold text-orange-600">
              {toolsOnSiteCount}
            </div>
            <p className="text-gray-600 mt-2">
              {toolsOnSiteCount === 1 ? 'herramienta' : 'herramientas'} desplegada{toolsOnSiteCount !== 1 ? 's' : ''}
            </p>
          </div>

          {toolsOnSiteList.length > 0 && (
            <div className="border-t border-gray-200 pt-4">
              <p className="text-xs font-semibold text-gray-700 mb-3">Últimas desplegadas:</p>
              <div className="space-y-2">
                {toolsOnSiteList.map((tool, index) => (
                  <div key={index} className="text-sm bg-gray-50 p-2 rounded">
                    <p className="font-medium text-gray-900">{tool.toolName}</p>
                    <p className="text-xs text-gray-600">
                      {tool.orderClient} • {tool.daysOnSite} días
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {toolsOnSiteList.length === 0 && (
            <div className="border-t border-gray-200 pt-4">
              <p className="text-xs text-gray-500">
                No hay herramientas en sitio actualmente
              </p>
            </div>
          )}
        </div>

        {/* Tarjeta 3: Cotizaciones Pendientes */}
        <div
          className="bg-white rounded-lg p-8"
          style={cardStyle}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Cotizaciones Pendientes</h2>
            <p className="text-sm text-gray-600 mt-1">En estado BORRADOR</p>
          </div>

          <div className="mb-6">
            <div className="text-5xl font-bold text-green-600">
              {pendingQuotesCount}
            </div>
            <p className="text-gray-600 mt-2">
              {pendingQuotesCount === 1 ? 'cotización' : 'cotizaciones'} por enviar
            </p>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-500">
              Revisa y envía cotizaciones en estado borrador
            </p>
          </div>
        </div>
      </div>

      {/* Sección adicional: Resumen rápido */}
      <div className="bg-white rounded-lg p-8" style={cardStyle}>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Resumen del Sistema</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border-l-4 border-blue-600 pl-4">
            <p className="text-xs text-gray-600 uppercase tracking-wider">Alertas Activas</p>
            <p className="text-2xl font-bold text-gray-900">{maintenanceAlertsCount}</p>
          </div>
          <div className="border-l-4 border-orange-600 pl-4">
            <p className="text-xs text-gray-600 uppercase tracking-wider">En Sitio</p>
            <p className="text-2xl font-bold text-gray-900">{toolsOnSiteCount}</p>
          </div>
          <div className="border-l-4 border-green-600 pl-4">
            <p className="text-xs text-gray-600 uppercase tracking-wider">Pendientes</p>
            <p className="text-2xl font-bold text-gray-900">{pendingQuotesCount}</p>
          </div>
          <div className="border-l-4 border-gray-400 pl-4">
            <p className="text-xs text-gray-600 uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold text-gray-900">
              {maintenanceAlertsCount + toolsOnSiteCount + pendingQuotesCount}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
