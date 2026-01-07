import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { NotificationBell } from '@/components/NotificationBell';
import type { ViewKey } from '@/firebase/permissions';

interface NavBarProps {
  currentView: 'dashboard' | 'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders' | 'reports';
  onViewChange: (view: 'dashboard' | 'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders' | 'reports') => void;
}

interface NavButtonProps {
  view: ViewKey;
  currentView: string;
  onViewChange: (view: ViewKey) => void;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ view, currentView, onViewChange, label }) => {
  const { canAccessView } = usePermissions();

  if (!canAccessView(view)) {
    return null;
  }

  return (
    <button
      onClick={() => onViewChange(view)}
      style={{
        padding: '8px 16px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: currentView === view ? '600' : '500',
        color: currentView === view ? '#005A9E' : '#6B7280',
        backgroundColor: currentView === view ? '#EFF6FF' : 'transparent',
        transition: 'all 0.2s',
      }}
    >
      {label}
    </button>
  );
};

export const NavBar: React.FC<NavBarProps> = ({ currentView, onViewChange }) => {
  const { loading } = usePermissions();

  if (loading) {
    return (
      <nav
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          gap: '32px',
        }}
      >
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1F2937' }}>
          Lencey System
        </div>
      </nav>
    );
  }

  return (
    <nav
      style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        padding: '0 24px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '32px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1F2937' }}>
          Lencey System
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <NavButton view="dashboard" currentView={currentView} onViewChange={onViewChange} label="Panel" />
          <NavButton view="inventory" currentView={currentView} onViewChange={onViewChange} label="Inventario" />
          <NavButton view="clients" currentView={currentView} onViewChange={onViewChange} label="Clientes" />
          <NavButton view="quotes" currentView={currentView} onViewChange={onViewChange} label="Cotizaciones" />
          <NavButton view="maintenance" currentView={currentView} onViewChange={onViewChange} label="Mantenimiento" />
          <NavButton view="serviceOrders" currentView={currentView} onViewChange={onViewChange} label="Órdenes de Servicio" />
          <NavButton view="reports" currentView={currentView} onViewChange={onViewChange} label="Reportes" />
        </div>
      </div>

      <NotificationBell />
    </nav>
  );
};

export default NavBar;
