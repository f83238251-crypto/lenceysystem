import { useState, useEffect, useCallback } from 'react';
import { quoteService } from '@/firebase';
import type { Quote, QuoteStatus } from '@/firebase';

export const useQuotes = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await quoteService.getAllQuotes();
      setQuotes(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error loading quotes';
      setError(message);
      console.error('useQuotes - getAllQuotes error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getQuoteById = useCallback(async (id: string) => {
    try {
      const quote = await quoteService.getQuoteById(id);
      return quote;
    } catch (err) {
      console.error('useQuotes - getQuoteById error:', err);
      return null;
    }
  }, []);

  const getQuotesByCustomer = useCallback(async (customerId: string) => {
    try {
      const customerQuotes = await quoteService.getQuotesByCustomer(customerId);
      return customerQuotes;
    } catch (err) {
      console.error('useQuotes - getQuotesByCustomer error:', err);
      return [];
    }
  }, []);

  const getQuotesByStatus = useCallback(async (status: QuoteStatus) => {
    try {
      const statusQuotes = await quoteService.getQuotesByStatus(status);
      return statusQuotes;
    } catch (err) {
      console.error('useQuotes - getQuotesByStatus error:', err);
      return [];
    }
  }, []);

  const addQuote = useCallback(
    async (quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt' | 'sentAt' | 'approvedAt'>) => {
      try {
        const id = await quoteService.createQuote(quote);
        await getAllQuotes();
        return id;
      } catch (err) {
        console.error('useQuotes - addQuote error:', err);
        throw err;
      }
    },
    [getAllQuotes]
  );

  const updateQuote = useCallback(
    async (id: string, updates: Partial<Quote>) => {
      try {
        await quoteService.updateQuote(id, updates);
        await getAllQuotes();
      } catch (err) {
        console.error('useQuotes - updateQuote error:', err);
        throw err;
      }
    },
    [getAllQuotes]
  );

  const deleteQuote = useCallback(
    async (id: string) => {
      try {
        await quoteService.deleteQuote(id);
        await getAllQuotes();
      } catch (err) {
        console.error('useQuotes - deleteQuote error:', err);
        throw err;
      }
    },
    [getAllQuotes]
  );

  // Auto-load quotes on mount
  useEffect(() => {
    getAllQuotes();
  }, [getAllQuotes]);

  return {
    quotes,
    loading,
    error,
    getAllQuotes,
    getQuoteById,
    getQuotesByCustomer,
    getQuotesByStatus,
    addQuote,
    updateQuote,
    deleteQuote,
  };
};
