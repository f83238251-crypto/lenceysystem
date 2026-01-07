import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { NotificationBell } from '@/components/NotificationBell';
import { SyncStatusIndicator } from '@/components/SyncStatusIndicator';
import type { ViewKey } from '@/firebase/permissions';

interface ResponsiveNavBarProps {
  currentView: 'dashboard' | 'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders' | 'reports';
  onViewChange: (view: 'dashboard' | 'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders' | 'reports') => void;
}

interface NavItemProps {
  view: ViewKey;
  currentView: string;
  onViewChange: (view: ViewKey) => void;
  label: string;
  isMobile?: boolean;
  onItemClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ view, currentView, onViewChange, label, isMobile = false, onItemClick }) => {
  const { canAccessView } = usePermissions();

  if (!canAccessView(view)) {
    return null;
  }

  const isActive = currentView === view;

  const handleClick = () => {
    onViewChange(view);
    onItemClick?.();
  };

  if (isMobile) {
    return (
      <button
        onClick={handleClick}
        style={{
          width: '100%',
          padding: '12px 16px',
          border: 'none',
          backgroundColor: isActive ? '#EFF6FF' : 'transparent',
          borderLeft: isActive ? '4px solid #005A9E' : '4px solid transparent',
          color: isActive ? '#005A9E' : '#6B7280',
          fontSize: '15px',
          fontWeight: isActive ? '600' : '500',
          cursor: 'pointer',
          transition: 'all 0.2s',
          textAlign: 'left',
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.backgroundColor = '#F9FAFB';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }
        }}
      >
        {label}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      style={{
        padding: '8px 16px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: isActive ? '600' : '500',
        color: isActive ? '#005A9E' : '#6B7280',
        backgroundColor: isActive ? '#EFF6FF' : 'transparent',
        transition: 'all 0.2s',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.backgroundColor = '#F9FAFB';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
        }
      }}
    >
      {label}
    </button>
  );
};

export const ResponsiveNavBar: React.FC<ResponsiveNavBarProps> = ({ currentView, onViewChange }) => {
  const { loading } = usePermissions();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems: Array<{ view: ViewKey; label: string }> = [
    { view: 'dashboard', label: 'Panel' },
    { view: 'inventory', label: 'Inventario' },
    { view: 'clients', label: 'Clientes' },
    { view: 'quotes', label: 'Cotizaciones' },
    { view: 'maintenance', label: 'Mantenimiento' },
    { view: 'serviceOrders', label: 'Órdenes' },
    { view: 'reports', label: 'Reportes' },
  ];

  if (loading) {
    return (
      <nav
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          padding: isMobile ? '0 12px' : '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ fontSize: '16px', fontWeight: '700', color: '#1F2937' }}>
          Lencey
        </div>
      </nav>
    );
  }

  return (
    <>
      {/* Header */}
      <nav
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          padding: isMobile ? '0 12px' : '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ fontSize: '16px', fontWeight: '700', color: '#1F2937' }}>
          Lencey
        </div>

        {/* Desktop Navigation */}
        {!isMobile && (
          <div style={{ display: 'flex', gap: '8px', flex: 1, marginLeft: '32px' }}>
            {navItems.map((item) => (
              <NavItem
                key={item.view}
                view={item.view}
                currentView={currentView}
                onViewChange={onViewChange}
                label={item.label}
              />
            ))}
          </div>
        )}

        {/* Right Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SyncStatusIndicator />
          <NotificationBell />

          {/* Mobile Menu Button */}
          {isMobile && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#1F2937',
                minHeight: '44px',
                minWidth: '44px',
                borderRadius: '6px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }}
              title="Menú"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Sidebar Menu */}
      {isMobile && isMobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            top: '60px',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            zIndex: 99,
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '60px',
              width: '100%',
              maxWidth: '280px',
              backgroundColor: '#FFFFFF',
              borderRight: '1px solid #E5E7EB',
              maxHeight: 'calc(100vh - 60px)',
              overflowY: 'auto',
              boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => (
              <NavItem
                key={item.view}
                view={item.view}
                currentView={currentView}
                onViewChange={onViewChange}
                label={item.label}
                isMobile
                onItemClick={() => setIsMobileMenuOpen(false)}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default ResponsiveNavBar;
