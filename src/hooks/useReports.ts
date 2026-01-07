import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/firebase';
import type { Product } from '@/firebase';

interface ReportData {
  totalSalesThisMonth: number;
  totalMaintenancesCompleted: number;
  inventoryValue: number;
  toolsInRepair: number;
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
    type: string;
  }>;
  overdueMaintenanceClients: Array<{
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    equipmentName: string;
    nextMaintenanceDate: Date;
    daysOverdue: number;
  }>;
  loading: boolean;
  error: string | null;
}

export const useReports = (): ReportData => {
  const [totalSalesThisMonth, setTotalSalesThisMonth] = useState(0);
  const [totalMaintenancesCompleted, setTotalMaintenancesCompleted] = useState(0);
  const [inventoryValue, setInventoryValue] = useState(0);
  const [toolsInRepair, setToolsInRepair] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState<Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
    type: string;
  }>>([]);
  const [overdueMaintenanceClients, setOverdueMaintenanceClients] = useState<Array<{
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    equipmentName: string;
    nextMaintenanceDate: Date;
    daysOverdue: number;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        setError(null);

        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

        // 1. Total Ventas del Mes (approved quotes en este mes)
        const quotesRef = collection(db, 'quotes');
        const approvedQuotesQuery = query(quotesRef, where('status', '==', 'APROBADA'));
        const quotesSnapshot = await getDocs(approvedQuotesQuery);

        let salesThisMonth = 0;
        for (const quoteDoc of quotesSnapshot.docs) {
          const quote = quoteDoc.data();
          const approvedAtValue = quote.approvedAt;
          const approvedAtDate = approvedAtValue instanceof Date ? approvedAtValue : new Date(String(approvedAtValue));
          
          if (approvedAtDate >= startOfMonth && approvedAtDate <= endOfMonth) {
            salesThisMonth += quote.total || 0;
          }
        }
        setTotalSalesThisMonth(salesThisMonth);

        // 2. Total Mantenimientos Realizados (serviceOrders completados en este mes)
        const ordersRef = collection(db, 'serviceOrders');
        const completedOrdersQuery = query(ordersRef, where('status', '==', 'COMPLETADA'));
        const ordersSnapshot = await getDocs(completedOrdersQuery);

        let maintenancesCompleted = 0;
        for (const orderDoc of ordersSnapshot.docs) {
          const order = orderDoc.data();
          const completedAtValue = order.completedAt;
          if (completedAtValue) {
            const completedAtDate = completedAtValue instanceof Date ? completedAtValue : new Date(String(completedAtValue));
            if (completedAtDate >= startOfMonth && completedAtDate <= endOfMonth) {
              maintenancesCompleted++;
            }
          }
        }
        setTotalMaintenancesCompleted(maintenancesCompleted);

        // 3. Valor del Inventario en Bodega y productos con bajo stock
        const productsRef = collection(db, 'products');
        const productsSnapshot = await getDocs(productsRef);

        let inventoryTotalValue = 0;
        let repairToolsCount = 0;
        const allProducts: Array<{
          id: string;
          name: string;
          sku: string;
          stock: number;
          type: string;
          price: number;
        }> = [];

        for (const productDoc of productsSnapshot.docs) {
          const product = productDoc.data() as Product;
          inventoryTotalValue += (product.stock || 0) * (product.price || 0);
          
          if (product.status === 'TALLER') {
            repairToolsCount++;
          }

          allProducts.push({
            id: productDoc.id,
            name: product.name,
            sku: product.sku,
            stock: product.stock || 0,
            type: product.type,
            price: product.price || 0,
          });
        }

        setInventoryValue(inventoryTotalValue);
        setToolsInRepair(repairToolsCount);

        // Top 5 productos con menos stock
        const sortedByStock = allProducts.sort((a, b) => a.stock - b.stock).slice(0, 5);
        setLowStockProducts(sortedByStock);

        // 4. Clientes con mantenimientos vencidos
        const customersRef = collection(db, 'customers');
        const customersSnapshot = await getDocs(customersRef);

        const overdueList = [];
        for (const customerDoc of customersSnapshot.docs) {
          const customer = customerDoc.data();
          const equipmentsRef = collection(db, 'customers', customerDoc.id, 'installedEquipments');
          const equipmentsSnapshot = await getDocs(equipmentsRef);

          for (const equipmentDoc of equipmentsSnapshot.docs) {
            const equipment = equipmentDoc.data();
            if (equipment.nextMaintenanceDate) {
              const nextMaintenanceDate = new Date(equipment.nextMaintenanceDate);
              if (nextMaintenanceDate < today) {
                const daysOverdue = Math.floor((today.getTime() - nextMaintenanceDate.getTime()) / (24 * 60 * 60 * 1000));
                overdueList.push({
                  clientName: customer.name || 'N/A',
                  clientEmail: customer.email || '',
                  clientPhone: customer.phone || '',
                  equipmentName: equipment.productName || 'N/A',
                  nextMaintenanceDate,
                  daysOverdue,
                });
              }
            }
          }
        }

        // Ordenar por días vencidos (descendente)
        overdueList.sort((a, b) => b.daysOverdue - a.daysOverdue);
        setOverdueMaintenanceClients(overdueList);

      } catch (err) {
        console.error('Error fetching report data:', err);
        setError(err instanceof Error ? err.message : 'Error al cargar datos del reporte');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  return {
    totalSalesThisMonth,
    totalMaintenancesCompleted,
    inventoryValue,
    toolsInRepair,
    lowStockProducts,
    overdueMaintenanceClients,
    loading,
    error,
  };
};
