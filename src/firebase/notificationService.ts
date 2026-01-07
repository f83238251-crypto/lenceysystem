import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  doc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { UserRole } from './permissions';

export type NotificationType = 'MAINTENANCE' | 'ORDER_COMPLETED' | 'SYSTEM' | 'ALERT';

export interface Notification {
  id?: string;
  recipientRole: UserRole;
  type: NotificationType;
  title: string;
  message: string;
  relatedData?: {
    clientName?: string;
    equipmentName?: string;
    nextMaintenanceDate?: Date;
    orderId?: string;
    clientId?: string;
  };
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Crea una nueva notificación
 */
export const createNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const docRef = await addDoc(notificationsRef, {
      ...notification,
      isRead: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Obtiene notificaciones para un rol específico
 */
export const getNotificationsByRole = async (
  role: UserRole,
  limit: number = 50
): Promise<Notification[]> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('recipientRole', '==', role),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.slice(0, limit).map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        recipientRole: data.recipientRole,
        type: data.type,
        title: data.title,
        message: data.message,
        relatedData: data.relatedData,
        isRead: data.isRead,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      };
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

/**
 * Obtiene notificaciones no leídas para un rol
 */
export const getUnreadNotifications = async (role: UserRole): Promise<Notification[]> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('recipientRole', '==', role),
      where('isRead', '==', false),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        recipientRole: data.recipientRole,
        type: data.type,
        title: data.title,
        message: data.message,
        relatedData: data.relatedData,
        isRead: data.isRead,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      };
    });
  } catch (error) {
    console.error('Error getting unread notifications:', error);
    return [];
  }
};

/**
 * Marca una notificación como leída
 */
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      isRead: true,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Marca todas las notificaciones como leídas para un rol
 */
export const markAllNotificationsAsRead = async (role: UserRole): Promise<void> => {
  try {
    const notifications = await getUnreadNotifications(role);
    const promises = notifications.map((notif) =>
      notif.id ? markNotificationAsRead(notif.id) : Promise.resolve()
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

/**
 * Elimina una notificación
 */
export const deleteNotification = async (notificationId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

/**
 * Crea notificación automática de mantenimiento vencido
 * Se llama cuando un equipo cumple su nextMaintenanceDate
 */
export const createMaintenanceNotification = async (
  clientName: string,
  equipmentName: string,
  nextMaintenanceDate: Date,
  clientId: string
): Promise<string> => {
  return createNotification({
    recipientRole: 'VENTAS',
    type: 'MAINTENANCE',
    title: 'Mantenimiento Vencido',
    message: `${clientName} requiere mantenimiento de ${equipmentName}. Fecha vencida: ${nextMaintenanceDate.toLocaleDateString('es-MX')}`,
    isRead: false,
    relatedData: {
      clientName,
      equipmentName,
      nextMaintenanceDate,
      clientId,
    },
  });
};

/**
 * Crea notificación de orden completada
 */
export const createOrderCompletedNotification = async (
  clientName: string,
  orderId: string
): Promise<string> => {
  return createNotification({
    recipientRole: 'VENTAS',
    type: 'ORDER_COMPLETED',
    title: 'Orden de Servicio Completada',
    message: `La orden de servicio para ${clientName} ha sido completada.`,
    isRead: false,
    relatedData: {
      clientName,
      orderId,
    },
  });
};
