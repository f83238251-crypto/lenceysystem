import React, { useState, useRef, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import type { Notification } from '@/firebase/notificationService';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: Notification) => {
    if (notification.id && !notification.isRead) {
      markAsRead(notification.id);
    }
  };

  const getNotificationColor = (type: string): string => {
    switch (type) {
      case 'MAINTENANCE':
        return '#DC2626'; // Rojo para mantenimiento
      case 'ORDER_COMPLETED':
        return '#059669'; // Verde para órdenes completadas
      case 'ALERT':
        return '#EA580C'; // Naranja para alertas
      default:
        return '#6B7280'; // Gris
    }
  };

  const getNotificationTypeLabel = (type: string): string => {
    switch (type) {
      case 'MAINTENANCE':
        return 'Mantenimiento';
      case 'ORDER_COMPLETED':
        return 'Orden Completada';
      case 'ALERT':
        return 'Alerta';
      default:
        return 'Notificación';
    }
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          transition: 'background-color 0.2s',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
        }}
        title={unreadCount > 0 ? `${unreadCount} notificación${unreadCount !== 1 ? 'es' : ''}` : 'Sin notificaciones'}
      >
        <Bell size={20} color="#1F2937" strokeWidth={1.5} />
        
        {/* Punto azul indicador */}
        {unreadCount > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              width: '8px',
              height: '8px',
              backgroundColor: '#3B82F6',
              borderRadius: '50%',
              boxShadow: '0 0 0 2px white, 0 0 0 3px #3B82F6',
            }}
          />
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: '0',
            marginTop: '8px',
            width: '400px',
            maxWidth: '95vw',
            backgroundColor: '#FFFFFF',
            borderRadius: '8px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid #E5E7EB',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#F9FAFB',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#1F2937' }}>
              Notificaciones
            </h3>
            <span
              style={{
                fontSize: '12px',
                fontWeight: '500',
                color: '#6B7280',
                backgroundColor: '#E5E7EB',
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              {unreadCount}
            </span>
          </div>

          {/* Contenido */}
          <div
            style={{
              maxHeight: '400px',
              overflowY: 'auto',
            }}
          >
            {notifications.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  textAlign: 'center',
                  color: '#6B7280',
                  fontSize: '14px',
                }}
              >
                No hay notificaciones
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #F3F4F6',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    backgroundColor: notification.isRead ? '#FFFFFF' : '#F0F9FF',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = '#F9FAFB';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = notification.isRead
                      ? '#FFFFFF'
                      : '#F0F9FF';
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {/* Indicador de tipo */}
                    <div
                      style={{
                        width: '4px',
                        backgroundColor: getNotificationColor(notification.type),
                        borderRadius: '2px',
                        minWidth: '4px',
                      }}
                    />

                    {/* Contenido */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '4px',
                        }}
                      >
                        <div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '13px',
                              fontWeight: notification.isRead ? '500' : '600',
                              color: '#1F2937',
                            }}
                          >
                            {notification.title}
                          </p>
                          <p
                            style={{
                              margin: '2px 0 0 0',
                              fontSize: '11px',
                              color: '#9CA3AF',
                              fontWeight: '400',
                            }}
                          >
                            {getNotificationTypeLabel(notification.type)}
                          </p>
                        </div>
                      </div>

                      <p
                        style={{
                          margin: '4px 0 0 0',
                          fontSize: '12px',
                          color: '#6B7280',
                          lineHeight: '1.4',
                          wordBreak: 'break-word',
                        }}
                      >
                        {notification.message}
                      </p>

                      {/* Fecha */}
                      <p
                        style={{
                          margin: '6px 0 0 0',
                          fontSize: '11px',
                          color: '#D1D5DB',
                        }}
                      >
                        {new Date(notification.createdAt).toLocaleDateString('es-MX', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    {/* Botón cerrar */}
                    {!notification.isRead && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (notification.id) {
                            markAsRead(notification.id);
                          }
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '4px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#9CA3AF',
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.color = '#EF4444';
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.color = '#9CA3AF';
                        }}
                        title="Marcar como leída"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div
              style={{
                padding: '8px 16px',
                borderTop: '1px solid #E5E7EB',
                backgroundColor: '#F9FAFB',
                textAlign: 'center',
              }}
            >
              <button
                onClick={() => {
                  // Aquí iría la función para marcar todas como leídas
                  setIsOpen(false);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#005A9E',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  transition: 'opacity 0.2s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = '0.8';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = '1';
                }}
              >
                Ver todas las notificaciones
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
