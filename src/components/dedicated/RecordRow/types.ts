import type { TransactionRecord } from 'store/types';

export interface RecordRowProps {
  columnStyles: {
    amount: string;
    date: string;
    memo: string;
    payee: string;
  };
  transactionRecord: TransactionRecord;
  isHighlighted?: boolean;
}
