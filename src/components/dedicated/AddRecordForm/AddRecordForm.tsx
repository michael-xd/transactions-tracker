import React, { type FC, type FormEvent, useState } from 'react';
import { useDispatch } from 'react-redux';
import cx from 'classnames';

import { columnStyles } from 'components/dedicated/TransactionsTable/TransactionsTable';
import Button from 'components/core/Button/Button';
import { addTransaction } from 'store/slices/transactionsSlice';
import type { Dispatch } from 'store/types';
import { FORM_VALIDATION } from 'config/constants';

import styles from './AddRecordForm.module.scss';

type FormErrors = {
  payee?: string;
  amount?: string;
  memo?: string;
};

const { MAX_PAYEE_LENGTH, MAX_MEMO_LENGTH, MAX_AMOUNT } = FORM_VALIDATION;

const AddRecordForm: FC = () => {
  const dispatch = useDispatch<Dispatch>();

  const [payee, setPayee] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!payee.trim()) {
      newErrors.payee = 'Payee is required';
    } else if (payee.length > MAX_PAYEE_LENGTH) {
      newErrors.payee = `Payee must be ${MAX_PAYEE_LENGTH} characters or less`;
    }

    if (!amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else if (Number.isNaN(Number(amount))) {
      newErrors.amount = 'Amount must be a number';
    } else if (Math.abs(Number(amount)) > MAX_AMOUNT) {
      newErrors.amount = `Amount must be less than ${MAX_AMOUNT.toLocaleString()}`;
    }

    if (memo.length > MAX_MEMO_LENGTH) {
      newErrors.memo = `Memo must be ${MAX_MEMO_LENGTH} characters or less`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await dispatch(addTransaction({
        payee: payee.trim(),
        amount: Math.round(Number(amount) * 100), // Convert to cents
        memo: memo.trim() || undefined,
        timestamp: Date.now(),
      })).unwrap();

      setPayee('');
      setAmount('');
      setMemo('');
      setErrors({});
      setHasAttemptedSubmit(false);
    } catch (error) {
      console.error('Failed to add transaction:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentDate = new Date().toLocaleDateString('en-CA');

  return (
    <div className={styles.root}>
      <div className={styles.header}>Add record</div>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.fields}>
          <div className={cx(styles.column, columnStyles.date)}>
            <input
              type="text"
              placeholder="Date (auto)"
              disabled
              value={currentDate}
              className={styles.inputDisabled}
            />
          </div>

          <div className={cx(styles.column, columnStyles.payee)}>
            <input
              type="text"
              placeholder="Payee *"
              value={payee}
              onChange={(e) => setPayee(e.target.value)}
              onBlur={hasAttemptedSubmit ? validate : undefined}
              disabled={isSubmitting}
              maxLength={MAX_PAYEE_LENGTH}
              className={errors.payee ? styles.inputError : ''}
            />
            {errors.payee && (
              <span className={styles.errorText}>{errors.payee}</span>
            )}
          </div>

          <div className={cx(styles.column, columnStyles.memo)}>
            <input
              type="text"
              placeholder="Memo"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              onBlur={hasAttemptedSubmit ? validate : undefined}
              disabled={isSubmitting}
              maxLength={MAX_MEMO_LENGTH}
              className={errors.memo ? styles.inputError : ''}
            />
            {errors.memo && (
              <span className={styles.errorText}>{errors.memo}</span>
            )}
          </div>

          <div className={cx(
            styles.column,
            styles['column--amount'],
            columnStyles.amount,
          )}>
            <input
              type="text"
              placeholder="Amount *"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={hasAttemptedSubmit ? validate : undefined}
              disabled={isSubmitting}
              className={errors.amount ? styles.inputError : ''}
            />
            {errors.amount && (
              <span className={styles.errorText}>{errors.amount}</span>
            )}
          </div>
        </div>

        <Button
          className={styles.buttonAdd}
          label={isSubmitting ? 'Adding...' : 'Add' }
          padding="small"
          width="auto"
          type="submit"
          isDisabled={isSubmitting}
        />
      </form>
    </div>
  );
};

export default AddRecordForm;
