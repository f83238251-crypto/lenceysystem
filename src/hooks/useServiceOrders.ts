import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { quoteService } from '@/firebase';
import type { Quote } from '@/firebase/quoteService';
import type { ServiceOrder } from '@/firebase/serviceOrderService';

export interface AvailableTool {
  id: string;
  name: string;
  type: string;
  status: string;
}

export const useServiceOrders = () => {
  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>([]);
  const [approvedQuotes, setApprovedQuotes] = useState<Quote[]>([]);
  const [availableTools, setAvailableTools] = useState<AvailableTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Get all service orders
        const ordersRef = collection(db, 'serviceOrders');
        const ordersSnapshot = await getDocs(ordersRef);
        const orders = ordersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          scheduledDate: doc.data().scheduledDate?.toDate?.(),
          createdAt: doc.data().createdAt?.toDate?.(),
          updatedAt: doc.data().updatedAt?.toDate?.(),
          completedAt: doc.data().completedAt?.toDate?.(),
        })) as ServiceOrder[];

        setServiceOrders(orders);

        // 2. Get approved quotes (status = APROBADA)
        const allQuotes = await quoteService.getAllQuotes();
        const approved = allQuotes.filter(q => q.status === 'APROBADA');
        setApprovedQuotes(approved);

        // 3. Get available tools (type = HERRAMIENTA and status = DISPONIBLE)
        const productsRef = collection(db, 'products');
        const toolsQuery = query(
          productsRef,
          where('type', '==', 'HERRAMIENTA'),
          where('status', '==', 'DISPONIBLE')
        );
        const toolsSnapshot = await getDocs(toolsQuery);
        const tools = toolsSnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name,
          type: doc.data().type,
          status: doc.data().status,
        })) as AvailableTool[];

        setAvailableTools(tools);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al obtener datos');
        console.error('[useServiceOrders] Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Refresh all data
      const ordersRef = collection(db, 'serviceOrders');
      const ordersSnapshot = await getDocs(ordersRef);
      const orders = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        scheduledDate: doc.data().scheduledDate?.toDate?.(),
        createdAt: doc.data().createdAt?.toDate?.(),
        updatedAt: doc.data().updatedAt?.toDate?.(),
        completedAt: doc.data().completedAt?.toDate?.(),
      })) as ServiceOrder[];

      setServiceOrders(orders);

      // Refresh tools
      const productsRef = collection(db, 'products');
      const toolsQuery = query(
        productsRef,
        where('type', '==', 'HERRAMIENTA'),
        where('status', '==', 'DISPONIBLE')
      );
      const toolsSnapshot = await getDocs(toolsQuery);
      const tools = toolsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        type: doc.data().type,
        status: doc.data().status,
      })) as AvailableTool[];

      setAvailableTools(tools);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar datos');
      console.error('[useServiceOrders] Error refrescando:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    serviceOrders,
    approvedQuotes,
    availableTools,
    loading,
    error,
    refreshData,
  };
};
