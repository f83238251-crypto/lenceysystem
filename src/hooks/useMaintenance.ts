import { useState, useEffect } from 'react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase/config';

export interface InstalledEquipmentItem {
  productId: string;
  productName: string;
  installationDate: Timestamp;
  nextMaintenanceDate: Timestamp;
  quantity: number;
  createdAt: Timestamp;
}

export interface MaintenanceRecord {
  customerId: string;
  customerName: string;
  email?: string;
  phone?: string;
  equipment: InstalledEquipmentItem;
  daysUntilMaintenance: number;
  isOverdue: boolean;
  statusColor: 'orange' | 'red';
}

export const useMaintenance = () => {
  const [maintenanceList, setMaintenanceList] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMaintenanceData = async () => {
      try {
        setLoading(true);
        setError(null);

        const customersRef = collection(db, 'customers');
        const customersSnapshot = await getDocs(customersRef);

        const maintenanceRecords: MaintenanceRecord[] = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (const customerDoc of customersSnapshot.docs) {
          const customerData = customerDoc.data();
          const customerId = customerDoc.id;
          const customerName = customerData.name || 'Sin nombre';
          const email = customerData.email || '';
          const phone = customerData.phone || '';

          // Get installed equipment subcollection
          const equipmentRef = collection(db, 'customers', customerId, 'installedEquipments');
          const equipmentSnapshot = await getDocs(equipmentRef);

          for (const equipmentDoc of equipmentSnapshot.docs) {
            const equipmentData = equipmentDoc.data() as InstalledEquipmentItem;
            const nextMaintenanceDate = equipmentData.nextMaintenanceDate.toDate();

            // Calculate days until maintenance
            const timeDiff = nextMaintenanceDate.getTime() - today.getTime();
            const daysUntilMaintenance = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

            // Include ALL equipment (no filter)
            const isOverdue = daysUntilMaintenance <= 0;

            maintenanceRecords.push({
              customerId,
              customerName,
              email,
              phone,
              equipment: equipmentData,
              daysUntilMaintenance,
              isOverdue,
              statusColor: isOverdue ? 'red' : 'orange',
            });
          }
        }

        // Sort by: overdue first, then by days (ascending)
        maintenanceRecords.sort((a, b) => {
          if (a.isOverdue && !b.isOverdue) return -1;
          if (!a.isOverdue && b.isOverdue) return 1;
          return a.daysUntilMaintenance - b.daysUntilMaintenance;
        });

        setMaintenanceList(maintenanceRecords);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al obtener datos de mantenimiento');
        console.error('[useMaintenance] Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMaintenanceData();
  }, []);

  return { maintenanceList, loading, error };
};
