import { useState, useCallback, useEffect } from 'react';
import { customersService, type Customer } from '@/firebase';

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await customersService.getAllCustomers();
      setCustomers(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error fetching customers';
      setError(message);
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await customersService.getCustomerById(id);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error fetching customer';
      setError(message);
      console.error('Error fetching customer:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomersByStatus = useCallback(
    async (status: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO') => {
      setLoading(true);
      setError(null);
      try {
        const data = await customersService.getCustomersByStatus(status);
        setCustomers(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Error fetching customers by status';
        setError(message);
        console.error('Error fetching customers by status:', err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const searchByRFC = useCallback(async (rfc: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await customersService.searchCustomerByRFC(rfc);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error searching customer';
      setError(message);
      console.error('Error searching customer:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addCustomer = useCallback(
    async (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
      setError(null);
      try {
        const id = await customersService.createCustomer(customerData);
        await fetchAllCustomers();
        return id;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Error creating customer';
        setError(message);
        console.error('Error creating customer:', err);
        throw err;
      }
    },
    [fetchAllCustomers]
  );

  const updateCustomer = useCallback(
    async (
      id: string,
      customerData: Partial<Omit<Customer, 'id' | 'createdAt'>>
    ) => {
      setError(null);
      try {
        await customersService.updateCustomer(id, customerData);
        await fetchAllCustomers();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Error updating customer';
        setError(message);
        console.error('Error updating customer:', err);
        throw err;
      }
    },
    [fetchAllCustomers]
  );

  const deleteCustomer = useCallback(
    async (id: string, userId: string) => {
      setError(null);
      try {
        await customersService.deleteCustomer(id, userId);
        await fetchAllCustomers();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Error deleting customer';
        setError(message);
        console.error('Error deleting customer:', err);
        throw err;
      }
    },
    [fetchAllCustomers]
  );

  // Load customers on mount
  useEffect(() => {
    fetchAllCustomers();
  }, [fetchAllCustomers]);

  return {
    customers,
    loading,
    error,
    fetchAllCustomers,
    fetchCustomerById,
    fetchCustomersByStatus,
    searchByRFC,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  };
};
