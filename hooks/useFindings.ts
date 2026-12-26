/**
 * useFindings.ts
 *
 * Fetches the researcher's findings list from pen-service,
 * and exposes submitFinding().
 */

import { useState, useEffect, useCallback } from 'react';
import { findingApi, Finding, FindingSubmitPayload } from '../services/api';

export function useFindings() {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await findingApi.list();
      setFindings(res.data ?? []);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load findings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submitFinding = async (payload: FindingSubmitPayload) => {
    await findingApi.submit(payload);
    await refresh();
  };

  return { findings, loading, error, refresh, submitFinding };
}
