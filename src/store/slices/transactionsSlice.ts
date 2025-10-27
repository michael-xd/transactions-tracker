import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import type { TransactionsState, CreateTransactionDTO, RootState } from 'store/types';
import { transactionsApi } from 'api/transactionsApi';
import { PAGINATION } from 'config/constants';

const initialState: TransactionsState = {
  items: [],
  status: 'idle',
  error: null,
  currentPage: 1,
  pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
  highlightedId: null,
};

// Async thunks
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async () => {
    const transactions = await transactionsApi.fetchAll();
    return transactions;
  }
);

export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (transaction: CreateTransactionDTO) => {
    const newTransaction = await transactionsApi.create(transaction);
    return newTransaction;
  }
);

// Slice
const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setPage(state, action) {
      state.currentPage = action.payload;
    },
    clearHighlight(state) {
      state.highlightedId = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch transactions
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch transactions';
      });

    // Add transaction
    builder
      .addCase(addTransaction.pending, (state) => {
        state.error = null;
      })
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.highlightedId = action.payload.id;
        state.items = [...state.items].sort((a, b) => b.timestamp - a.timestamp);
        state.currentPage = 1;
      })
      .addCase(addTransaction.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to add transaction';
      });
  },
});

// Actions
export const { setPage, clearHighlight, clearError } = transactionsSlice.actions;

// Selectors
export const selectTransactionsState = (state: RootState) => state.transactions;

export const selectAllTransactions = (state: RootState) => state.transactions.items;

export const selectTransactionsStatus = (state: RootState) => state.transactions.status;

export const selectTransactionsError = (state: RootState) => state.transactions.error;

export const selectCurrentPage = (state: RootState) => state.transactions.currentPage;

export const selectPageSize = (state: RootState) => state.transactions.pageSize;

export const selectHighlightedId = (state: RootState) => state.transactions.highlightedId;

// Memoized selector
export const selectSortedTransactions = createSelector(
  [selectAllTransactions],
  (transactions) => {
    return [...transactions].sort((a, b) => b.timestamp - a.timestamp);
  }
);

export const selectPaginatedTransactions = createSelector(
  [selectSortedTransactions, selectCurrentPage, selectPageSize],
  (sortedTransactions, currentPage, pageSize) => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedTransactions.slice(startIndex, endIndex);
  }
);

export const selectPaginationInfo = createSelector(
  [selectSortedTransactions, selectCurrentPage, selectPageSize],
  (sortedTransactions, currentPage, pageSize) => ({
    currentPage,
    pageSize,
    totalItems: sortedTransactions.length,
    totalPages: Math.ceil(sortedTransactions.length / pageSize),
  })
);

export default transactionsSlice.reducer;
