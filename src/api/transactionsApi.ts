import type { CreateTransactionDTO, TransactionRecord } from 'store/types';

class TransactionsApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'TransactionsApiError';
  }
}

export const transactionsApi = {
  async fetchAll(): Promise<TransactionRecord[]> {
    try {
      const response = await fetch('/api/transactions');

      if (!response.ok) {
        throw new TransactionsApiError(
          `Failed to fetch transactions: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();

      return Array.isArray(data) ? data : data.transactions || [];
    } catch (error) {
      if (error instanceof TransactionsApiError) {
        throw error;
      }

      console.error('API Error:', error);
      throw new TransactionsApiError('Unable to connect. Please check your connection.');
    }
  },

  async create(transaction: CreateTransactionDTO): Promise<TransactionRecord> {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transaction),
      });

      if (!response.ok) {
        throw new TransactionsApiError(
          `Failed to create transaction: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();

      return data.transaction || data;
    } catch (error) {
      if (error instanceof TransactionsApiError) {
        throw error;
      }

      console.error('API Error:', error);
      throw new TransactionsApiError('Failed to save transaction. Please try again.');
    }
  },
};
