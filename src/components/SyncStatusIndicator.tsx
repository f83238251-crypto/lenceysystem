import React, { useEffect, useState } from 'react';
import { onSyncStateChange, type SyncState } from '@/firebase/offlineService';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export const SyncStatusIndicator: React.FC = () => {
  const [syncState, setSyncState] = useState<SyncState>({
    isOnline: navigator.onLine,
    isSyncing: false,
    lastSyncTime: null,
    pendingChanges: 0,
  });

  useEffect(() => {
    const unsubscribe = onSyncStateChange(setSyncState);
    return unsubscribe;
  }, []);

  // Determinar el color y mensaje
  const getStatusInfo = () => {
    if (!syncState.isOnline) {
      return {
        icon: <WifiOff size={16} />,
        text: 'Sin conexión (Modo offline)',
        bgColor: '#FEF3C7',
        textColor: '#92400E',
        borderColor: '#FBBF24',
      };
    }

    if (syncState.isSyncing) {
      return {
        icon: <RefreshCw size={16} className="animate-spin" />,
        text: 'Sincronizando...',
        bgColor: '#DBEAFE',
        textColor: '#1E40AF',
        borderColor: '#3B82F6',
      };
    }

    return {
      icon: <Wifi size={16} />,
      text: `Sincronizado ${syncState.lastSyncTime ? new Date(syncState.lastSyncTime).toLocaleTimeString('es-MX') : ''}`,
      bgColor: '#D1FAE5',
      textColor: '#065F46',
      borderColor: '#10B981',
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '500',
        border: `1px solid ${statusInfo.borderColor}`,
        backgroundColor: statusInfo.bgColor,
        color: statusInfo.textColor,
        minHeight: '32px',
      }}
      title={`Estado: ${syncState.isOnline ? 'En línea' : 'Sin conexión'}`}
    >
      {statusInfo.icon}
      <span>{statusInfo.text}</span>
    </div>
  );
};

export default SyncStatusIndicator;
