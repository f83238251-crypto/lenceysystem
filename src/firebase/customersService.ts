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
} from 'firebase/firestore';
import { db, AUDIT_LOGS_COLLECTION } from './config';

export interface GeoLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  role?: string;
}

export interface InstalledEquipment {
  productId: string;
  productName: string;
  installationDate: Date;
  quantity: number;
  serialNumber?: string;
  lastMaintenanceDate?: Date;
  nextMaintenanceDate?: Date;
  notes?: string;
}

export interface Customer {
  id?: string;
  companyName: string;
  rfc: string;
  installationAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    geoLocation?: GeoLocation;
  };
  primaryContacts: ContactInfo[];
  installedEquipments: InstalledEquipment[];
  status?: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO';
  createdAt?: Date;
  updatedAt?: Date;
}

const CUSTOMERS_COLLECTION = 'customers';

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

export const customersService = {
  async getAllCustomers(): Promise<Customer[]> {
    try {
      const querySnapshot = await getDocs(
        collection(db, CUSTOMERS_COLLECTION)
      );
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        installedEquipments: (doc.data().installedEquipments || []).map(
          (eq: {
            installationDate?: { toDate: () => Date };
            lastMaintenanceDate?: { toDate: () => Date };
            nextMaintenanceDate?: { toDate: () => Date };
          }) => ({
            ...eq,
            installationDate: eq.installationDate?.toDate(),
            lastMaintenanceDate: eq.lastMaintenanceDate?.toDate(),
            nextMaintenanceDate: eq.nextMaintenanceDate?.toDate(),
          })
        ),
      } as Customer));
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  },

  async getCustomerById(id: string): Promise<Customer | null> {
    try {
      const docRef = doc(db, CUSTOMERS_COLLECTION, id);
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
        installedEquipments: (data.installedEquipments || []).map(
          (eq: {
            installationDate?: { toDate: () => Date };
            lastMaintenanceDate?: { toDate: () => Date };
            nextMaintenanceDate?: { toDate: () => Date };
          }) => ({
            ...eq,
            installationDate: eq.installationDate?.toDate(),
            lastMaintenanceDate: eq.lastMaintenanceDate?.toDate(),
            nextMaintenanceDate: eq.nextMaintenanceDate?.toDate(),
          })
        ),
      } as Customer;
    } catch (error) {
      console.error('Error fetching customer:', error);
      throw error;
    }
  },

  async getCustomersByStatus(
    status: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO'
  ): Promise<Customer[]> {
    try {
      const q = query(
        collection(db, CUSTOMERS_COLLECTION),
        where('status', '==', status)
      );
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        installedEquipments: (doc.data().installedEquipments || []).map(
          (eq: {
            installationDate?: { toDate: () => Date };
            lastMaintenanceDate?: { toDate: () => Date };
            nextMaintenanceDate?: { toDate: () => Date };
          }) => ({
            ...eq,
            installationDate: eq.installationDate?.toDate(),
            lastMaintenanceDate: eq.lastMaintenanceDate?.toDate(),
            nextMaintenanceDate: eq.nextMaintenanceDate?.toDate(),
          })
        ),
      } as Customer));
    } catch (error) {
      console.error('Error fetching customers by status:', error);
      throw error;
    }
  },

  async searchCustomerByRFC(rfc: string): Promise<Customer | null> {
    try {
      const q = query(
        collection(db, CUSTOMERS_COLLECTION),
        where('rfc', '==', rfc.toUpperCase())
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return null;
      }

      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
        installedEquipments: (data.installedEquipments || []).map(
          (eq: {
            installationDate?: { toDate: () => Date };
            lastMaintenanceDate?: { toDate: () => Date };
            nextMaintenanceDate?: { toDate: () => Date };
          }) => ({
            ...eq,
            installationDate: eq.installationDate?.toDate(),
            lastMaintenanceDate: eq.lastMaintenanceDate?.toDate(),
            nextMaintenanceDate: eq.nextMaintenanceDate?.toDate(),
          })
        ),
      } as Customer;
    } catch (error) {
      console.error('Error searching customer by RFC:', error);
      throw error;
    }
  },

  async createCustomer(
    customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    try {
      // Check if RFC already exists
      const existingCustomer = await this.searchCustomerByRFC(
        customerData.rfc
      );
      if (existingCustomer) {
        throw new Error(`Customer with RFC ${customerData.rfc} already exists`);
      }

      const docRef = await addDoc(collection(db, CUSTOMERS_COLLECTION), {
        ...customerData,
        rfc: customerData.rfc.toUpperCase(),
        status: customerData.status || 'ACTIVO',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        installedEquipments: (customerData.installedEquipments || []).map(
          (eq) => ({
            ...eq,
            installationDate: eq.installationDate
              ? Timestamp.fromDate(
                  eq.installationDate instanceof Date
                    ? eq.installationDate
                    : new Date(eq.installationDate)
                )
              : Timestamp.now(),
            lastMaintenanceDate: eq.lastMaintenanceDate
              ? Timestamp.fromDate(
                  eq.lastMaintenanceDate instanceof Date
                    ? eq.lastMaintenanceDate
                    : new Date(eq.lastMaintenanceDate)
                )
              : undefined,
            nextMaintenanceDate: eq.nextMaintenanceDate
              ? Timestamp.fromDate(
                  eq.nextMaintenanceDate instanceof Date
                    ? eq.nextMaintenanceDate
                    : new Date(eq.nextMaintenanceDate)
                )
              : undefined,
          })
        ),
      });

      return docRef.id;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  async updateCustomer(
    id: string,
    customerData: Partial<Omit<Customer, 'id' | 'createdAt'>>
  ): Promise<void> {
    try {
      const docRef = doc(db, CUSTOMERS_COLLECTION, id);
      const updateData: Partial<Omit<Customer, 'id' | 'createdAt'>> & { updatedAt: Timestamp } = {
        ...customerData,
        updatedAt: Timestamp.now().toDate() as Date & Timestamp,
      };

      // Handle RFC case sensitivity
      if (customerData.rfc) {
        updateData.rfc = customerData.rfc.toUpperCase();
      }

      // Handle installedEquipments Timestamps
      if (customerData.installedEquipments) {
        updateData.installedEquipments = customerData.installedEquipments.map(equipment => ({
          ...equipment,
          installationDate: equipment.installationDate instanceof Timestamp
            ? equipment.installationDate.toDate()
            : equipment.installationDate,
          lastMaintenanceDate: equipment.lastMaintenanceDate instanceof Timestamp
            ? equipment.lastMaintenanceDate.toDate()
            : equipment.lastMaintenanceDate,
          nextMaintenanceDate: equipment.nextMaintenanceDate instanceof Timestamp
            ? equipment.nextMaintenanceDate.toDate()
            : equipment.nextMaintenanceDate,
        }));
      }

      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  },

  async addInstalledEquipment(
    customerId: string,
    equipment: InstalledEquipment
  ): Promise<void> {
    try {
      const customer = await this.getCustomerById(customerId);
      if (!customer) {
        throw new Error(`Customer with ID ${customerId} not found`);
      }

      const updatedEquipments = [
        ...customer.installedEquipments,
        {
          ...equipment,
          installationDate:
            equipment.installationDate instanceof Date
              ? equipment.installationDate
              : new Date(equipment.installationDate),
        },
      ];

      await this.updateCustomer(customerId, {
        installedEquipments: updatedEquipments,
      });
    } catch (error) {
      console.error('Error adding installed equipment:', error);
      throw error;
    }
  },

  async removeInstalledEquipment(
    customerId: string,
    productId: string
  ): Promise<void> {
    try {
      const customer = await this.getCustomerById(customerId);
      if (!customer) {
        throw new Error(`Customer with ID ${customerId} not found`);
      }

      const updatedEquipments = customer.installedEquipments.filter(
        (eq) => eq.productId !== productId
      );

      await this.updateCustomer(customerId, {
        installedEquipments: updatedEquipments,
      });
    } catch (error) {
      console.error('Error removing installed equipment:', error);
      throw error;
    }
  },

  async updateInstalledEquipment(
    customerId: string,
    productId: string,
    equipmentData: Partial<InstalledEquipment>
  ): Promise<void> {
    try {
      const customer = await this.getCustomerById(customerId);
      if (!customer) {
        throw new Error(`Customer with ID ${customerId} not found`);
      }

      const updatedEquipments = customer.installedEquipments.map((eq) =>
        eq.productId === productId
          ? {
              ...eq,
              ...equipmentData,
              installationDate:
                equipmentData.installationDate || eq.installationDate,
            }
          : eq
      );

      await this.updateCustomer(customerId, {
        installedEquipments: updatedEquipments,
      });
    } catch (error) {
      console.error('Error updating installed equipment:', error);
      throw error;
    }
  },

  async deleteCustomer(id: string, userId: string): Promise<void> {
    try {
      const docRef = doc(db, CUSTOMERS_COLLECTION, id);
      await updateDoc(docRef, {
        deleted: true, // Soft delete: marcar como eliminado
        updatedAt: new Date(),
      });

      await logAuditAction(userId, 'BORRAR_CLIENTE', `Cliente marcado como eliminado con ID: ${id}`);
    } catch (error) {
      console.error('Error soft deleting customer:', error);
      throw error;
    }
  },

  async deleteAllCustomers(): Promise<void> {
    try {
      const querySnapshot = await getDocs(
        collection(db, CUSTOMERS_COLLECTION)
      );
      for (const docSnap of querySnapshot.docs) {
        await deleteDoc(docSnap.ref);
      }
    } catch (error) {
      console.error('Error deleting all customers:', error);
      throw error;
    }
  },
};
