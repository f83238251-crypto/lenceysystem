import { useState, useEffect } from 'react';
import { usePermissions } from './usePermissions';
import { getUnreadNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '@/firebase/notificationService';
import type { Notification } from '@/firebase/notificationService';

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

export const useNotifications = (): NotificationsState => {
  const { role } = usePermissions();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotificationsSync = async () => {
      if (!role) {
        setNotifications([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const unreadNotifications = await getUnreadNotifications(role);
        setNotifications(unreadNotifications);
      } catch (err) {
        console.error('Error fetching notifications:', err);
        setError(err instanceof Error ? err.message : 'Error cargando notificaciones');
      } finally {
        setLoading(false);
      }
    };

    fetchNotificationsSync();
    
    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotificationsSync, 30000);
    return () => clearInterval(interval);
  }, [role]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications((prev) =>
        prev.filter((notif) => notif.id !== notificationId)
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      if (role) {
        await markAllNotificationsAsRead(role);
        setNotifications([]);
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications((prev) =>
        prev.filter((notif) => notif.id !== notificationId)
      );
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const refreshNotificationsManually = async () => {
    if (!role) {
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const unreadNotifications = await getUnreadNotifications(role);
      setNotifications(unreadNotifications);
    } catch (err) {
      console.error('Error refreshing notifications:', err);
      setError(err instanceof Error ? err.message : 'Error cargando notificaciones');
    } finally {
      setLoading(false);
    }
  };

  return {
    notifications,
    unreadCount: notifications.length,
    loading,
    error,
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
    deleteNotification: handleDeleteNotification,
    refreshNotifications: refreshNotificationsManually,
  };
};
