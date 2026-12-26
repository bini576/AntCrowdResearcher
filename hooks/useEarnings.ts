/**
 * useEarnings.ts
 *
 * Fetches the researcher's earnings summary from pen-service.
 */

import { useState, useEffect, useCallback } from 'react';
import { earningsApi, EarningsSummary } from '../services/api';

export function useEarnings() {
  const [summary, setSummary]   = useState<EarningsSummary | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await earningsApi.summary();
      setSummary(res.data ?? null);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load earnings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { summary, loading, error, refresh };
}