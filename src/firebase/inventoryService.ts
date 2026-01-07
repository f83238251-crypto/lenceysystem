import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
} from 'firebase/firestore';
import { db, AUDIT_LOGS_COLLECTION } from './config';

export type ProductType = 'EQUIPO' | 'MATERIAL' | 'HERRAMIENTA';
export type ToolStatus = 'DISPONIBLE' | 'EN_USO' | 'TALLER';

export interface Product {
  id?: string;
  sku: string;
  name: string;
  type: ProductType;
  stock: number;
  price: number;
  isSaleable: boolean;
  status?: ToolStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const PRODUCTS_COLLECTION = 'products';

async function logAuditAction(
  userId: string,
  action: string,
  description: string
): Promise<void> {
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

export const inventoryService = {
  async getAllProducts(): Promise<Product[]> {
    try {
      const querySnapshot = await getDocs(
        collection(db, PRODUCTS_COLLECTION)
      );
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      } as Product));
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  async getProductsByType(type: ProductType): Promise<Product[]> {
    try {
      const q = query(
        collection(db, PRODUCTS_COLLECTION),
        where('type', '==', type)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      } as Product));
    } catch (error) {
      console.error('Error fetching products by type:', error);
      throw error;
    }
  },

  async getSaleableProducts(): Promise<Product[]> {
    try {
      const q = query(
        collection(db, PRODUCTS_COLLECTION),
        where('isSaleable', '==', true)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      } as Product));
    } catch (error) {
      console.error('Error fetching saleable products:', error);
      throw error;
    }
  },

  async addProduct(product: Omit<Product, 'id'>): Promise<string> {
    try {
      if (product.type === 'HERRAMIENTA') {
        product.isSaleable = false;
        if (!product.status) {
          product.status = 'DISPONIBLE';
        }
      }

      const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
        ...product,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    try {
      if (product.type === 'HERRAMIENTA' && product.isSaleable !== false) {
        product.isSaleable = false;
      }

      const docRef = doc(db, PRODUCTS_COLLECTION, id);
      await updateDoc(docRef, {
        ...product,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  async deleteProduct(id: string): Promise<void> {
    try {
      const docRef = doc(db, PRODUCTS_COLLECTION, id);
      await updateDoc(docRef, {
        deleted: true, // Soft delete: marcar como eliminado
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error soft deleting product:', error);
      throw error;
    }
  },

  async updateToolStatus(
    id: string,
    status: ToolStatus,
    userId: string
  ): Promise<void> {
    try {
      const docRef = doc(db, PRODUCTS_COLLECTION, id);
      await updateDoc(docRef, {
        status,
        updatedAt: new Date(),
      });
      await logAuditAction(
        userId,
        'CAMBIAR_ESTADO_HERRAMIENTA',
        `Estado de herramienta con ID: ${id} cambiado a ${status}`
      );
    } catch (error) {
      console.error('Error updating tool status:', error);
      throw error;
    }
  },

  async checkSkuExists(sku: string): Promise<boolean> {
    try {
      const q = query(
        collection(db, PRODUCTS_COLLECTION),
        where('sku', '==', sku)
      );
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking SKU existence:', error);
      throw error;
    }
  },
};
