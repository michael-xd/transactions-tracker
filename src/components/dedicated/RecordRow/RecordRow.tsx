import React, { FC } from 'react';
import cx from 'classnames';

import Currency from 'components/core/Currency/Currency';
import { formatTransactionDate } from 'utils/dateFormat';

import { RecordRowProps } from './types';
import styles from './RecordRow.module.scss';

const RecordRow: FC<RecordRowProps> = ({
  columnStyles,
  transactionRecord,
  isHighlighted = false,
}) => {
  const { amount, payee, timestamp, memo } = transactionRecord;
  const isNegative = amount < 0;

  return (
    <div className={cx(styles.root, {
      [styles.highlighted]: isHighlighted,
    })}>
      <div className={cx(styles.column, columnStyles.date)}>
        {formatTransactionDate(timestamp)}
      </div>
      <div
        className={cx(styles.column, columnStyles.payee, styles.ellipsis)}
        title={payee}
      >
        {payee}
      </div>
      <div
        className={cx(styles.column, columnStyles.memo, styles.ellipsis)}
        title={memo || undefined}
      >
        {memo || '—'}
      </div>
      <div className={cx(styles.column, columnStyles.amount)}>
        <Currency
          amount={amount}
          className={cx(styles.currency, {
            [styles.negative]: isNegative,
          })}
        />
      </div>
    </div>
  );
};

export default React.memo(RecordRow);
