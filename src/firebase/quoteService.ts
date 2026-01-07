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
  serverTimestamp,
} from 'firebase/firestore';
import { db, AUDIT_LOGS_COLLECTION } from './config';

export type QuoteStatus = 'BORRADOR' | 'ENVIADA' | 'APROBADA';

export interface QuoteItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quote {
  id?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: QuoteItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  status: QuoteStatus;
  notes?: string;
  createdAt?: Date;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updatedAt?: any; // Cambiado a 'any' para resolver conflicto de tipo
  sentAt?: Date;
  approvedAt?: Date;
}
export interface InstalledEquipmentRecord {
  productId: string;
  productName: string;
  installationDate: Date;
  nextMaintenanceDate: Date;
}

const QUOTES_COLLECTION = 'quotes';

export const quoteService = {
  async getAllQuotes(): Promise<Quote[]> {
    try {
      const querySnapshot = await getDocs(collection(db, QUOTES_COLLECTION));
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        sentAt: doc.data().sentAt?.toDate(),
        approvedAt: doc.data().approvedAt?.toDate(),
      } as Quote));
    } catch (error) {
      console.error('Error fetching quotes:', error);
      throw error;
    }
  },

  async getQuoteById(id: string): Promise<Quote | null> {
    try {
      const docRef = doc(db, QUOTES_COLLECTION, id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return null;
      }

      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
        sentAt: data.sentAt?.toDate(),
        approvedAt: data.approvedAt?.toDate(),
      } as Quote;
    } catch (error) {
      console.error('Error fetching quote:', error);
      throw error;
    }
  },

  async getQuotesByCustomer(customerId: string): Promise<Quote[]> {
    try {
      const q = query(
        collection(db, QUOTES_COLLECTION),
        where('customerId', '==', customerId)
      );
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        sentAt: doc.data().sentAt?.toDate(),
        approvedAt: doc.data().approvedAt?.toDate(),
      } as Quote));
    } catch (error) {
      console.error('Error fetching quotes by customer:', error);
      throw error;
    }
  },

  async getQuotesByStatus(status: QuoteStatus): Promise<Quote[]> {
    try {
      const q = query(
        collection(db, QUOTES_COLLECTION),
        where('status', '==', status)
      );
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        sentAt: doc.data().sentAt?.toDate(),
        approvedAt: doc.data().approvedAt?.toDate(),
      } as Quote));
    } catch (error) {
      console.error('Error fetching quotes by status:', error);
      throw error;
    }
  },

  async createQuote(quoteData: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      // Validar items no esté vacío
      if (!quoteData.items || quoteData.items.length === 0) {
        throw new Error('La cotización debe tener al menos un artículo');
      }

      // Asegurar que los totales están calculados correctamente
      const subtotal = quoteData.items.reduce((sum, item) => sum + item.total, 0);
      const taxAmount = subtotal * (quoteData.taxRate / 100);
      const total = subtotal + taxAmount;

      const docRef = await addDoc(collection(db, QUOTES_COLLECTION), {
        ...quoteData,
        subtotal,
        taxAmount,
        total,
        createdAt: Timestamp.now(),
        updatedAt: (serverTimestamp() as unknown) as Timestamp,
      });

      return docRef.id;
    } catch (error) {
      console.error('Error creating quote:', error);
      throw error;
    }
  },

  async updateQuote(
    id: string,
    quoteData: Partial<Omit<Quote, 'id' | 'createdAt'>>
  ): Promise<void> {
    try {
      const docRef = doc(db, QUOTES_COLLECTION, id);
      const updateData: Partial<Omit<Quote, 'id' | 'createdAt'>> & { updatedAt: Timestamp } = {
        ...quoteData,
        updatedAt: Timestamp.now(),
      };

      // Recalcular totales si cambian los items o taxRate
      if (quoteData.items || quoteData.taxRate !== undefined) {
        const items = quoteData.items || (await this.getQuoteById(id))?.items || [];
        const taxRate = quoteData.taxRate ?? (await this.getQuoteById(id))?.taxRate ?? 0;

        const subtotal = items.reduce((sum, item) => sum + item.total, 0);
        const taxAmount = subtotal * (taxRate / 100);
        const total = subtotal + taxAmount;

        updateData.subtotal = subtotal;
        updateData.taxAmount = taxAmount;
        updateData.total = total;
      }

      // Agregar timestamps para cambios de estado
      if (quoteData.status === 'ENVIADA' && !quoteData.sentAt) {
        updateData.sentAt = Timestamp.now().toDate(); // Convertir Timestamp a Date
      }
      if (quoteData.status === 'APROBADA' && !quoteData.approvedAt) {
        updateData.approvedAt = Timestamp.now().toDate(); // Convertir Timestamp a Date
      }

      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Error updating quote:', error);
      throw error;
    }
  },

  async deleteQuote(id: string): Promise<void> {
    try {
      const docRef = doc(db, QUOTES_COLLECTION, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting quote:', error);
      throw error;
    }
  },

  async deleteAllQuotes(): Promise<void> {
    try {
      const querySnapshot = await getDocs(collection(db, QUOTES_COLLECTION));
      for (const docSnap of querySnapshot.docs) {
        await deleteDoc(docSnap.ref);
      }
    } catch (error) {
      console.error('Error deleting all quotes:', error);
      throw error;
    }
  },

  // Utility method para calcular totales
  calculateTotals(items: QuoteItem[], taxRate: number) {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
    };
  },

  // Utility method para crear item de cotización
  createQuoteItem(
    productId: string,
    productName: string,
    quantity: number,
    unitPrice: number
  ): QuoteItem {
    return {
      productId,
      productName,
      quantity,
      unitPrice: Math.round(unitPrice * 100) / 100,
      total: Math.round(quantity * unitPrice * 100) / 100,
    };
  },

  // Aprobar cotización: descuenta stock, registra equipo instalado y programa mantenimiento
  async approveQuote(quoteId: string, userId: string): Promise<void> {
    try {
      console.log(`[approveQuote] Iniciando aprobación de cotización: ${quoteId}`);

      // Obtener datos de la cotización
      const quote = await this.getQuoteById(quoteId);
      if (!quote) {
        throw new Error(`Cotización no encontrada: ${quoteId}`);
      }

      if (quote.status !== 'ENVIADA') {
        throw new Error(
          `Solo se pueden aprobar cotizaciones en estado ENVIADA. Estado actual: ${quote.status}`
        );
      }

      // Ejecutar transacción para asegurar consistencia
      await runTransaction(db, async (transaction) => {
        const quoteRef = doc(db, 'quotes', quoteId);
        const customerRef = doc(db, 'customers', quote.customerId);

        // 1. Descontar stock de inventario para cada artículo
        for (const item of quote.items) {
          const productRef = doc(db, 'products', item.productId);
          const productDoc = await transaction.get(productRef);

          if (!productDoc.exists()) {
            throw new Error(`Producto no encontrado: ${item.productId}`);
          }

          const currentStock = productDoc.data().quantity || 0;
          const newStock = currentStock - item.quantity;

          if (newStock < 0) {
            throw new Error(
              `Stock insuficiente para ${item.productName}. Disponible: ${currentStock}, Solicitado: ${item.quantity}`
            );
          }

          transaction.update(productRef, {
            quantity: newStock,
            updatedAt: Timestamp.now(),
          });
        }

        // 2. Registrar equipo instalado en cliente
        const customerDoc = await transaction.get(customerRef);

        if (!customerDoc.exists()) {
          throw new Error(`Cliente no encontrado: ${quote.customerId}`);
        }

        // Calcular fecha de próximo mantenimiento (6 meses desde hoy)
        const today = new Date();
        const nextMaintenanceDate = new Date(today);
        nextMaintenanceDate.setMonth(nextMaintenanceDate.getMonth() + 6);

        // Crear registros de equipos instalados
        const installedEquipments = quote.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          installationDate: Timestamp.now(),
          nextMaintenanceDate: Timestamp.fromDate(nextMaintenanceDate),
          quantity: item.quantity,
        }));

        // Agregar equipos instalados a la sub-colección del cliente
        for (const equipment of installedEquipments) {
          const installationDate = new Date();
          const maintenanceDate = new Date(installationDate);
          maintenanceDate.setMonth(maintenanceDate.getMonth() + 6);

          transaction.set(
            doc(db, 'customers', quote.customerId, 'installedEquipments', equipment.productId),
            {
              productId: equipment.productId,
              productName: equipment.productName,
              installationDate: Timestamp.fromDate(installationDate),
              nextMaintenanceDate: Timestamp.fromDate(maintenanceDate),
              quantity: equipment.quantity,
              createdAt: Timestamp.now(),
            },
            { merge: true }
          );
        }

        // 3. Actualizar estado de cotización a APROBADA
        transaction.update(quoteRef, {
          status: 'APROBADA',
          approvedAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        console.log(`[approveQuote] Cotización aprobada exitosamente: ${quoteId}`);
      });

      // Registrar acción en el log de auditoría
      await logAuditAction(userId, 'CREAR_COTIZACION', `Cotización aprobada con ID: ${quoteId}`);

      console.log(`[approveQuote] Transacción completada para cotización: ${quoteId}`);
    } catch (error) {
      console.error(
        `[approveQuote] Error durante la aprobación de cotización ${quoteId}:`,
        error
      );
      throw error;
    }
  },

  async validateQuoteStock(quoteId: string): Promise<void> {
    try {
      const quote = await this.getQuoteById(quoteId);
      if (!quote) {
        throw new Error(`Cotización no encontrada: ${quoteId}`);
      }

      for (const item of quote.items) {
        const productRef = doc(db, 'products', item.productId);
        const productDoc = await getDoc(productRef);

        if (!productDoc.exists()) {
          throw new Error(`Producto no encontrado: ${item.productId}`);
        }

        const currentStock = productDoc.data().quantity || 0;
        if (currentStock < item.quantity) {
          throw new Error(
            `Stock insuficiente para ${item.productName}. Disponible: ${currentStock}, Solicitado: ${item.quantity}`
          );
        }
      }
    } catch (error) {
      console.error('Error validando stock de cotización:', error);
      throw error;
    }
  },
};

async function logAuditAction(userId: string, action: string, description: string): Promise<void> {
  try {
    await addDoc(collection(db, AUDIT_LOGS_COLLECTION), {
      userId,
      action,
      description,
      date: new Date(),
    });
  } catch (error) {
    console.error('Error logging audit action:', error);
  }
}
