import { useCallback, useState } from 'react';
import { fetchServerHealth } from '../services/healthService';

/**
 * Manages on-demand checks against the backend /api/health endpoint
 * while keeping the frontend runnable independently if the backend is stopped.
 */
export function useServerHealth() {
  const [status, setStatus] = useState('idle');
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    setStatus('loading');
    setError(null);

    try {
      const data = await fetchServerHealth();
      setPayload(data);
      setStatus('online');
    } catch (err) {
      setPayload(null);
      setError(err instanceof Error ? err.message : 'Unable to reach API server');
      setStatus('offline');
    }
  }, []);

  return {
    status,
    payload,
    error,
    checkHealth,
  };
}
