import React from 'react';
import { db } from './config';
import {
  enableIndexedDbPersistence,
  disableNetwork,
  enableNetwork,
} from 'firebase/firestore';

/**
 * Estado de sincronización de Firestore
 */
export interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: Date | null;
  pendingChanges: number;
}

// Estado global de sincronización
let syncState: SyncState = {
  isOnline: navigator.onLine,
  isSyncing: false,
  lastSyncTime: null,
  pendingChanges: 0,
};

// Array de listeners
const syncStateListeners: ((state: SyncState) => void)[] = [];

/**
 * Obtiene el estado actual de sincronización
 */
export const getSyncState = (): SyncState => {
  return { ...syncState };
};

/**
 * Suscribe a cambios en el estado de sincronización
 */
export const onSyncStateChange = (callback: (state: SyncState) => void): (() => void) => {
  syncStateListeners.push(callback);
  // Llamar inmediatamente con el estado actual
  callback(syncState);

  // Retornar función para desuscribirse
  return () => {
    const index = syncStateListeners.indexOf(callback);
    if (index > -1) {
      syncStateListeners.splice(index, 1);
    }
  };
};

/**
 * Notifica a todos los listeners de cambios en el estado de sincronización
 */
const notifySyncStateChange = (newState: Partial<SyncState>): void => {
  syncState = { ...syncState, ...newState };
  syncStateListeners.forEach((listener) => listener(syncState));
};

/**
 * Inicializa la persistencia offline de Firestore
 */
export const initializeOfflinePersistence = async (): Promise<void> => {
  try {
    // Habilitar persistencia en IndexedDB
    // Esto permite que Firestore guarde datos localmente
    await enableIndexedDbPersistence(db);
    console.log('\u2713 Persistencia offline de Firestore habilitada');
  } catch (error) {
    if ((error as { code?: string }).code === 'failed-precondition') {
      // Múltiples pestañas abiertas, la persistencia solo funciona en una
      console.warn('Advertencia: Persistencia offline deshabilitada (múltiples pestañas)');
    } else if ((error as { code?: string }).code === 'unimplemented') {
      // Navegador no soporta persistencia
      console.warn('Advertencia: Navegador no soporta persistencia offline');
    } else {
      console.error('Error habilitando persistencia offline:', error);
    }
  }

  // Configurar listeners de conexión/desconexión
  setupNetworkListeners();
};

/**
 * Configura listeners para detectar cambios de conexión de red
 */
const setupNetworkListeners = (): void => {
  // Detectar cuando se pierde/recupera la conexión de red
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Inicial
  updateNetworkState();
};

/**
 * Actualiza el estado de conexión de red
 */
const updateNetworkState = async (): Promise<void> => {
  const isOnline = navigator.onLine;

  if (isOnline && !syncState.isOnline) {
    // Se recuperó la conexión
    handleOnline();
  } else if (!isOnline && syncState.isOnline) {
    // Se perdió la conexión
    handleOffline();
  }
};

/**
 * Maneja la recuperación de conexión de red
 */
const handleOnline = async (): Promise<void> => {
  console.log('✓ Conexión de red recuperada');
  notifySyncStateChange({ isOnline: true, isSyncing: true });

  try {
    // Re-habilitar la red en Firestore
    await enableNetwork(db);
    notifySyncStateChange({
      isSyncing: false,
      lastSyncTime: new Date(),
    });
    console.log('✓ Firestore sincronizado y listo');
  } catch (error) {
    console.error('Error habilitando red de Firestore:', error);
    notifySyncStateChange({ isSyncing: false });
  }
};

/**
 * Maneja la pérdida de conexión de red
 */
const handleOffline = async (): Promise<void> => {
  console.log('⚠ Conexión de red perdida');
  notifySyncStateChange({ isOnline: false });

  try {
    // Deshabilitar la red en Firestore para usar caché local
    await disableNetwork(db);
    console.log('✓ Usando modo offline con datos en caché');
  } catch (error) {
    console.error('Error deshabilitando red de Firestore:', error);
  }
};

/**
 * Hook para monitorear el estado de sincronización (React)
 */
export const useSyncState = () => {
  const [syncState, setSyncState] = React.useState<SyncState>(getSyncState());

  React.useEffect(() => {
    const unsubscribe = onSyncStateChange(setSyncState);
    return unsubscribe;
  }, []);

  return syncState;
};

export default {
  initializeOfflinePersistence,
  getSyncState,
  onSyncStateChange,
  updateNetworkState,
};
