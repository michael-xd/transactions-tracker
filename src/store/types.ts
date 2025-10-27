import type store from './store';

export type Dispatch = typeof store.dispatch;

export type RootState = ReturnType<typeof store.getState>;

export type TransactionRecord = {
  amount: number;
  id: string;
  memo?: string;
  payee: string;
  timestamp: number;
};

export type CreateTransactionDTO = {
  amount: number;
  memo?: string;
  payee: string;
  timestamp: number;
};

export type TransactionsState = {
  items: TransactionRecord[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  currentPage: number;
  pageSize: number;
  highlightedId: string | null;
};

export type PaginationInfo = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
};
