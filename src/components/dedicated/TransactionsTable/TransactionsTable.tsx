import React, { type FC, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import cx from 'classnames';

import RecordRow from 'components/dedicated/RecordRow/RecordRow';
import Spinner from 'components/core/Spinner/Spinner';
import {
  fetchTransactions,
  selectPaginatedTransactions,
  selectTransactionsStatus,
  selectTransactionsError,
  selectHighlightedId,
  clearHighlight,
} from 'store/slices/transactionsSlice';
import type { Dispatch } from 'store/types';
import { TIMING } from 'config/constants';

import styles from './TransactionsTable.module.scss';

export const columnStyles = {
  amount: styles['column--amount'],
  payee: styles['column--payee'],
  date: styles['column--date'],
  memo: styles['column--memo'],
};

type TransactionsTableProps = {
  isRefreshing?: boolean;
};

const TransactionsTable: FC<TransactionsTableProps> = ({ isRefreshing = false }) => {
  const dispatch = useDispatch<Dispatch>();

  const transactions = useSelector(selectPaginatedTransactions);
  const status = useSelector(selectTransactionsStatus);
  const error = useSelector(selectTransactionsError);
  const highlightedId = useSelector(selectHighlightedId);

  // Fetch transactions on mount
  useEffect(() => {
    dispatch(fetchTransactions());
  }, [dispatch]);

  // Auto-clear highlight after timeout
  useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => {
        dispatch(clearHighlight());
      }, TIMING.HIGHLIGHT_DURATION_MS);

      return () => clearTimeout(timer);
    }
  }, [highlightedId, dispatch]);

  // Loading state
  if (status === 'loading' && transactions.length === 0) {
    return (
      <div className={styles.root}>
        <div className={styles.loadingContainer}>
          <Spinner size={3} />
          <p>Loading transactions...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (status === 'failed' && error) {
    return (
      <div className={styles.root}>
        <div className={styles.errorContainer}>
          <p className={styles.errorMessage}>{error}</p>
          <button type="button" onClick={() => dispatch(fetchTransactions())}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.tableHeader}>
        <div className={cx(styles.column, columnStyles.date)}>
          Date
          {isRefreshing && (
            <Spinner size={1} className={styles.refreshSpinner} />
          )}
        </div>
        <div className={cx(styles.column, columnStyles.payee)}>Payee</div>
        <div className={cx(styles.column, columnStyles.memo)}>Memo</div>
        <div className={cx(styles.column, columnStyles.amount)}>Amount</div>
      </div>

      <div>
        {transactions.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No transactions found</p>
          </div>
        ) : (
          transactions.map((transaction) => (
            <RecordRow
              key={transaction.id}
              columnStyles={columnStyles}
              transactionRecord={transaction}
              isHighlighted={transaction.id === highlightedId}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionsTable;
