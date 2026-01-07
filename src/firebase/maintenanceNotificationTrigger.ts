import {
  collection,
  query,
  where,
  getDocs,
  doc,
} from 'firebase/firestore';
import { db } from './config';
import { createMaintenanceNotification } from './notificationService';

/**
 * Verifica clientes que tienen equipos con fechas de mantenimiento vencidas
 * y crea notificaciones automáticas para el rol VENTAS
 */
export const checkAndCreateMaintenanceNotifications = async () => {
  try {
    // Obtener todos los clientes
    const customersSnapshot = await getDocs(collection(db, 'customers'));

    for (const customerDoc of customersSnapshot.docs) {
      const customerData = customerDoc.data();
      const customerName = customerData.name || 'Cliente desconocido';
      const customerRef = doc(db, 'customers', customerDoc.id);

      // Obtener equipos instalados del cliente
      const equipmentSnapshot = await getDocs(
        collection(customerRef, 'installedEquipments')
      );

      for (const equipmentDoc of equipmentSnapshot.docs) {
        const equipmentData = equipmentDoc.data();
        const nextMaintenanceDate = equipmentData.nextMaintenanceDate;

        // Si nextMaintenanceDate existe y es una fecha válida
        if (nextMaintenanceDate) {
          const nextDate = new Date(nextMaintenanceDate.toDate?.() || nextMaintenanceDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          nextDate.setHours(0, 0, 0, 0);

          // Si la fecha de mantenimiento es hoy o anterior (vencida)
          if (nextDate <= today) {
            // Verificar si ya existe una notificación reciente para este mantenimiento
            const existingNotifications = await getDocs(
              query(
                collection(db, 'notifications'),
                where('type', '==', 'MAINTENANCE'),
                where('relatedData.clientId', '==', customerDoc.id),
                where('relatedData.equipmentName', '==', equipmentData.name)
              )
            );

            // Si no hay notificación reciente (creada en los últimos 24 horas), crear una nueva
            const hasRecentNotification = existingNotifications.docs.some((doc) => {
              const createdAt = new Date(doc.data().createdAt.toDate?.() || doc.data().createdAt);
              const hoursDiff = (new Date().getTime() - createdAt.getTime()) / (1000 * 60 * 60);
              return hoursDiff < 24;
            });

            if (!hasRecentNotification) {
              try {
                await createMaintenanceNotification(
                  customerName,
                  equipmentData.name || 'Equipo desconocido',
                  nextDate,
                  customerDoc.id
                );
                console.log(`Notificación creada para ${customerName} - ${equipmentData.name}`);
              } catch (error) {
                console.error(
                  `Error creando notificación para ${customerName}:`,
                  error
                );
              }
            }
          }
        }
      }
    }

    console.log('Verificación de notificaciones completada');
  } catch (error) {
    console.error('Error en checkAndCreateMaintenanceNotifications:', error);
  }
};

/**
 * Inicia un proceso que verifica mantenimientos vencidos periódicamente
 * Se ejecuta cada 1 hora (3600000 ms)
 * @returns Función para detener la verificación periódica
 */
export const startMaintenanceNotificationCheck = (intervalMs: number = 3600000) => {
  // Ejecutar verificación inmediatamente
  checkAndCreateMaintenanceNotifications();

  // Luego ejecutar periódicamente
  const intervalId = setInterval(() => {
    checkAndCreateMaintenanceNotifications();
  }, intervalMs);

  // Retornar función para detener el intervalo
  return () => clearInterval(intervalId);
};
