import transactionsReducer, {
  setPage,
  clearHighlight,
  addTransaction,
  selectSortedTransactions,
  selectPaginatedTransactions,
  selectPaginationInfo,
} from './transactionsSlice';
import type { TransactionsState, TransactionRecord, RootState } from 'store/types';

// Mock transactions
const mockTransactions: TransactionRecord[] = [
  { id: '1', payee: 'Test 1', amount: 1000, timestamp: 1655220335000 },
  { id: '2', payee: 'Test 2', amount: 2000, timestamp: 1658220335000 }, // Newer
  { id: '3', payee: 'Test 3', amount: 3000, timestamp: 1651220335000 }, // Older
];

const createMockState = (overrides?: Partial<TransactionsState>): RootState => ({
  transactions: {
    items: [],
    status: 'idle',
    error: null,
    currentPage: 1,
    pageSize: 10,
    highlightedId: null,
    ...overrides,
  },
});

describe('transactionsSlice', () => {
  describe('reducers', () => {
    it('handles setPage action', () => {
      const initialState = createMockState().transactions;
      const state = transactionsReducer(initialState, setPage(3));

      expect(state.currentPage).toBe(3);
    });

    it('handles clearHighlight action', () => {
      const initialState = createMockState({ highlightedId: 'test-id' }).transactions;
      const state = transactionsReducer(initialState, clearHighlight());

      expect(state.highlightedId).toBeNull();
    });

    it('calculates correct page for new transaction on addTransaction.fulfilled', () => {
      // Setup: 25 transactions, 10 per page, newest first
      const existingTransactions: TransactionRecord[] = Array.from({ length: 25 }, (_, i) => ({
        id: `existing-${i}`,
        payee: `Payee ${i}`,
        amount: 1000 + i,
        timestamp: 1655220335000 + i * 1000, // Incrementing timestamps
      }));

      const initialState = createMockState({
        items: existingTransactions,
        currentPage: 2,
        pageSize: 10,
      }).transactions;

      // Add new transaction with NEWEST timestamp
      const newTransaction: TransactionRecord = {
        id: 'new-transaction',
        payee: 'New Payee',
        amount: 5000,
        timestamp: 1655220335000 + 30000, // Newest timestamp
      };

      const state = transactionsReducer(
        initialState,
        addTransaction.fulfilled(newTransaction, '', {
          payee: 'New Payee',
          amount: 5000,
          timestamp: newTransaction.timestamp,
        })
      );

      // Should navigate to page 1 (where newest transaction appears)
      expect(state.currentPage).toBe(1);
      expect(state.items).toHaveLength(26);
      expect(state.highlightedId).toBe('new-transaction');
    });
  });

  describe('selectors', () => {
    it('selectSortedTransactions sorts transactions newest first', () => {
      const state = createMockState({ items: mockTransactions });
      const sorted = selectSortedTransactions(state);

      expect(sorted[0].id).toBe('2'); // Newest (1658220335000)
      expect(sorted[1].id).toBe('1'); // Middle (1655220335000)
      expect(sorted[2].id).toBe('3'); // Oldest (1651220335000)
    });

    it('selectPaginatedTransactions returns correct page slice', () => {
      const manyTransactions: TransactionRecord[] = Array.from({ length: 25 }, (_, i) => ({
        id: `tx-${i}`,
        payee: `Payee ${i}`,
        amount: 1000,
        timestamp: 1655220335000 + i * 1000,
      }));

      const state = createMockState({
        items: manyTransactions,
        currentPage: 2,
        pageSize: 10,
      });

      const paginated = selectPaginatedTransactions(state);

      expect(paginated).toHaveLength(10);
      // Should be items 10-19 (0-indexed, sorted newest first)
      expect(paginated[0].id).toBe('tx-14'); // Index 10 after sorting
    });

    it('selectPaginationInfo calculates correct metadata', () => {
      const manyTransactions: TransactionRecord[] = Array.from({ length: 25 }, (_, i) => ({
        id: `tx-${i}`,
        payee: `Payee ${i}`,
        amount: 1000,
        timestamp: 1655220335000,
      }));

      const state = createMockState({
        items: manyTransactions,
        currentPage: 2,
        pageSize: 10,
      });

      const paginationInfo = selectPaginationInfo(state);

      expect(paginationInfo).toEqual({
        currentPage: 2,
        pageSize: 10,
        totalItems: 25,
        totalPages: 3, // Math.ceil(25 / 10) = 3
      });
    });

    it('selectPaginationInfo handles single page correctly', () => {
      const state = createMockState({
        items: mockTransactions, // Only 3 items
        currentPage: 1,
        pageSize: 10,
      });

      const paginationInfo = selectPaginationInfo(state);

      expect(paginationInfo.totalPages).toBe(1);
    });
  });
});
