import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchTransactions } from 'store/slices/transactionsSlice';
import type { Dispatch } from 'store/types';
import { TIMING } from 'config/constants';

type UseTransactionPollingOptions = {
  intervalMs?: number;
  enabled?: boolean;
};

export const useTransactionPolling = ({
  intervalMs = TIMING.POLLING_INTERVAL_MS,
  enabled = true,
}: UseTransactionPollingOptions = {}) => {
  const dispatch = useDispatch<Dispatch>();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const poll = async () => {
      setIsRefreshing(true);
      try {
        await dispatch(fetchTransactions()).unwrap();
      } catch (error) {
        console.error('Polling error:', error);
      } finally {
        setTimeout(() => setIsRefreshing(false), TIMING.SPINNER_MIN_VISIBLE_MS);
      }
    };

    intervalRef.current = setInterval(poll, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [dispatch, intervalMs, enabled]);

  return { isRefreshing };
};
