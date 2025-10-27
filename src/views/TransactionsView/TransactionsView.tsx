import React, { ReactElement } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import AddRecordForm from 'components/dedicated/AddRecordForm/AddRecordForm';
import TransactionsTable from 'components/dedicated/TransactionsTable/TransactionsTable';
import Pagination from 'components/core/Pagination/Pagination';
import { useTransactionPolling } from 'hooks/useTransactionPolling';
import { setPage, selectPaginationInfo } from 'store/slices/transactionsSlice';
import type { Dispatch } from 'store/types';

import styles from './TransactionsView.module.scss';

const TransactionsView = (): ReactElement => {
  const dispatch = useDispatch<Dispatch>();
  const { isRefreshing } = useTransactionPolling();
  const paginationInfo = useSelector(selectPaginationInfo);

  const handlePageChange = (page: number) => {
    dispatch(setPage(page));
  };

  return (
    <div className={styles.root}>
      <TransactionsTable isRefreshing={isRefreshing} />
      <Pagination
        paginationInfo={paginationInfo}
        onPageChange={handlePageChange}
      />
      <AddRecordForm />
    </div>
  );
};

export default TransactionsView;
