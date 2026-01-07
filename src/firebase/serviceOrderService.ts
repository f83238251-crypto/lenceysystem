import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  Timestamp,
  runTransaction,
} from 'firebase/firestore';
import { db } from './config';
import type { Product } from './inventoryService'; // Cambiado a importación de solo tipo

export type ServiceOrderStatus = 'PLANEADA' | 'EN_EJECUCIÓN' | 'COMPLETADA' | 'CANCELADA';

export interface ServiceOrderTool {
  toolId: string;
  toolName: string;
  toolType: string;
  previousStatus: string;
}

export interface ToolReturnEntry {
  toolId: string;
  toolName: string;
  returnStatus: 'DISPONIBLE' | 'TALLER'; // DISPONIBLE: sin daño, TALLER: dañada
  isDamaged: boolean;
  damageNotes?: string;
}

export interface ServicePhotoEvidence {
  url: string;
  fileName: string;
  timestamp: Date;
  size: number;
  contentType: string;
}

export interface ServiceOrder {
  id?: string;
  quoteId: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  assignedTechnician: string;
  scheduledDate: Date;
  tools: ServiceOrderTool[];
  status: ServiceOrderStatus;
  notes?: string;
  evidences?: ServicePhotoEvidence[]; // Fotos de evidencia del servicio (máx 3)
  createdAt?: Date;
  updatedAt?: Date;
  completedAt?: Date;
}

const SERVICE_ORDERS_COLLECTION = 'serviceOrders';

export const serviceOrderService = {
  // CREATE
  async createServiceOrder(data: Omit<ServiceOrder, 'id'>) {
    try {
      const docData = {
        ...data,
        scheduledDate: data.scheduledDate instanceof Date 
          ? Timestamp.fromDate(data.scheduledDate)
          : data.scheduledDate,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      // Crear la orden y cambiar status de herramientas a EN_SITIO en una transacción
      const result = await runTransaction(db, async (transaction) => {
        // 1. Agregar la orden de servicio
        const ordersRef = collection(db, SERVICE_ORDERS_COLLECTION);
        const docRef = await addDoc(ordersRef, docData);

        // 2. Cambiar status de herramientas a EN_SITIO
        for (const tool of data.tools) {
          const toolRef = doc(db, 'products', tool.toolId);
          transaction.update(toolRef, {
            status: 'EN_SITIO',
            updatedAt: Timestamp.now(),
          });

          console.log(`[serviceOrderService] Herramienta actualizada - ${tool.toolName}: ${tool.previousStatus} → EN_SITIO`);
        }

        return docRef.id;
      });

      return result;
    } catch (error) {
      console.error('[serviceOrderService] Error creando orden:', error);
      throw error;
    }
  },

  // READ
  async getServiceOrder(id: string) {
    try {
      const docRef = doc(db, SERVICE_ORDERS_COLLECTION, id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error('Orden de servicio no encontrada');
      }

      return {
        id: docSnap.id,
        ...docSnap.data(),
        scheduledDate: docSnap.data().scheduledDate?.toDate(),
        createdAt: docSnap.data().createdAt?.toDate(),
        updatedAt: docSnap.data().updatedAt?.toDate(),
        completedAt: docSnap.data().completedAt?.toDate(),
      } as ServiceOrder;
    } catch (error) {
      console.error('[serviceOrderService] Error obteniendo orden:', error);
      throw error;
    }
  },

  // READ ALL
  async getAllServiceOrders() {
    try {
      const q = query(collection(db, SERVICE_ORDERS_COLLECTION));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        scheduledDate: doc.data().scheduledDate?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      })) as ServiceOrder[];
    } catch (error) {
      console.error('[serviceOrderService] Error obteniendo órdenes:', error);
      throw error;
    }
  },

  // READ by Quote ID
  async getServiceOrdersByQuoteId(quoteId: string) {
    try {
      const q = query(
        collection(db, SERVICE_ORDERS_COLLECTION),
        where('quoteId', '==', quoteId)
      );
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        scheduledDate: doc.data().scheduledDate?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      })) as ServiceOrder[];
    } catch (error) {
      console.error('[serviceOrderService] Error obteniendo órdenes por quote:', error);
      throw error;
    }
  },

  // READ by Status
  async getServiceOrdersByStatus(status: ServiceOrderStatus) {
    try {
      const q = query(
        collection(db, SERVICE_ORDERS_COLLECTION),
        where('status', '==', status)
      );
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        scheduledDate: doc.data().scheduledDate?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      })) as ServiceOrder[];
    } catch (error) {
      console.error('[serviceOrderService] Error obteniendo órdenes por status:', error);
      throw error;
    }
  },

  // UPDATE
  async updateServiceOrder(id: string, data: Partial<Omit<ServiceOrder, 'id'>>) {
    try {
      const docRef = doc(db, SERVICE_ORDERS_COLLECTION, id);
      const updateData = {
        ...data,
        scheduledDate: data.scheduledDate instanceof Date 
          ? Timestamp.fromDate(data.scheduledDate)
          : data.scheduledDate,
        updatedAt: Timestamp.now(),
      };

      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('[serviceOrderService] Error actualizando orden:', error);
      throw error;
    }
  },

  // COMPLETE SERVICE ORDER (Returns tools and changes status)
  async completeServiceOrder(id: string, toolReturns: ToolReturnEntry[], evidences?: ServicePhotoEvidence[]) {
    try {
      const ordersRef = doc(db, SERVICE_ORDERS_COLLECTION, id);
      const orderSnap = await getDoc(ordersRef);

      if (!orderSnap.exists()) {
        throw new Error('Orden de servicio no encontrada');
      }

      const orderData = orderSnap.data() as ServiceOrder;

      // Validate: all tools must be returned
      if (toolReturns.length !== orderData.tools.length) {
        throw new Error('Debes confirmar la devolución de todas las herramientas');
      }

      await runTransaction(db, async (transaction) => {
        // 1. Actualizar orden a COMPLETADA
        transaction.update(ordersRef, {
          status: 'COMPLETADA',
          evidences: evidences || [],
          completedAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        // 2. Procesar devolución de herramientas
        for (const toolReturn of toolReturns) {
          const toolRef = doc(db, 'products', toolReturn.toolId);
          
          // Determine final status based on return status
          const finalStatus = toolReturn.returnStatus; // DISPONIBLE o TALLER

          transaction.update(toolRef, {
            status: finalStatus,
            updatedAt: Timestamp.now(),
          });
        }
      });

      console.log(`[serviceOrderService] Finalización de orden completada: ${id}. Herramientas procesadas: ${toolReturns.length}. Evidencias: ${evidences?.length || 0}`);
    } catch (error) {
      console.error('[serviceOrderService] Error completando orden:', error);
      throw error;
    }
  },

  // DELETE
  async deleteServiceOrder(id: string) {
    try {
      const docRef = doc(db, SERVICE_ORDERS_COLLECTION, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('[serviceOrderService] Error eliminando orden:', error);
      throw error;
    }
  },

  // GET AVAILABLE TOOLS
  async getAvailableTools(): Promise<Product[]> {
    try {
      const q = query(
        collection(db, 'products'),
        where('type', '==', 'HERRAMIENTA'),
        where('status', '==', 'DISPONIBLE')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Product));
    } catch (error) {
      console.error('Error fetching available tools:', error);
      throw error;
    }
  },
};
