import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/firebase';
import type { ServiceOrder } from '@/firebase/serviceOrderService';

interface DashboardData {
  maintenanceAlertsCount: number;
  toolsOnSiteCount: number;
  toolsOnSiteList: Array<{ toolName: string; orderClient: string; daysOnSite: number }>;
  pendingQuotesCount: number;
  loading: boolean;
  error: string | null;
}

export const useDashboard = (): DashboardData => {
  const [maintenanceAlertsCount, setMaintenanceAlertsCount] = useState(0);
  const [toolsOnSiteCount, setToolsOnSiteCount] = useState(0);
  const [toolsOnSiteList, setToolsOnSiteList] = useState<Array<{ toolName: string; orderClient: string; daysOnSite: number }>>([]);
  const [pendingQuotesCount, setPendingQuotesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Alertas de Mantenimiento: clientes con nextMaintenanceDate esta semana
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const customersRef = collection(db, 'customers');
        const customersSnapshot = await getDocs(customersRef);
        
        let maintenanceCount = 0;
        for (const customerDoc of customersSnapshot.docs) {
          const equipmentsRef = collection(db, 'customers', customerDoc.id, 'installedEquipments');
          const equipmentsSnapshot = await getDocs(equipmentsRef);
          
          for (const equipmentDoc of equipmentsSnapshot.docs) {
            const equipment = equipmentDoc.data();
            if (equipment.nextMaintenanceDate) {
              const nextMaintenanceDate = new Date(equipment.nextMaintenanceDate);
              if (nextMaintenanceDate >= today && nextMaintenanceDate <= nextWeek) {
                maintenanceCount++;
              }
            }
          }
        }
        setMaintenanceAlertsCount(maintenanceCount);

        // 2. Herramientas en Sitio: estado EN_SITIO
        const productsRef = collection(db, 'products');
        const toolsInSiteQuery = query(productsRef, where('status', '==', 'EN_SITIO'));
        const toolsInSiteSnapshot = await getDocs(toolsInSiteQuery);
        
        setToolsOnSiteCount(toolsInSiteSnapshot.size);

        // Obtener detalles de herramientas en sitio desde órdenes
        const ordersRef = collection(db, 'serviceOrders');
        const ordersQuery = query(ordersRef, where('status', '==', 'EN_EJECUCIÓN'));
        const ordersSnapshot = await getDocs(ordersQuery);
        
        const toolsList: Array<{ toolName: string; orderClient: string; daysOnSite: number }> = [];
        for (const orderDoc of ordersSnapshot.docs) {
          const order = orderDoc.data() as ServiceOrder;
          const createdAtValue = order.createdAt;
          const createdAtDate = createdAtValue instanceof Date ? createdAtValue : new Date(String(createdAtValue));
          const daysOnSite = Math.floor((today.getTime() - createdAtDate.getTime()) / (24 * 60 * 60 * 1000));
          for (const tool of order.tools) {
            toolsList.push({
              toolName: tool.toolName,
              orderClient: order.customerName,
              daysOnSite,
            });
          }
        }
        setToolsOnSiteList(toolsList.slice(0, 5)); // Mostrar máximo 5

        // 3. Cotizaciones Pendientes: estado BORRADOR
        const quotesRef = collection(db, 'quotes');
        const pendingQuotesQuery = query(quotesRef, where('status', '==', 'BORRADOR'));
        const pendingQuotesSnapshot = await getDocs(pendingQuotesQuery);
        
        setPendingQuotesCount(pendingQuotesSnapshot.size);

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Error al cargar datos del dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return {
    maintenanceAlertsCount,
    toolsOnSiteCount,
    toolsOnSiteList,
    pendingQuotesCount,
    loading,
    error,
  };
};
