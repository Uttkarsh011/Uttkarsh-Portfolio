import { useCallback, useEffect, useRef, useState } from 'react';

const sessionCache = new Map();
const inflightRequests = new Map();

function subscribeToFetch(cacheKey, fetcher) {
  if (inflightRequests.has(cacheKey)) {
    const existing = inflightRequests.get(cacheKey);
    existing.subscribers += 1;
    return {
      promise: existing.promise,
      release() {
        existing.subscribers -= 1;
        if (existing.subscribers <= 0) {
          existing.controller.abort();
          inflightRequests.delete(cacheKey);
        }
      },
    };
  }

  const controller = new AbortController();
  const entry = {
    controller,
    subscribers: 1,
    promise: null,
  };

  entry.promise = Promise.resolve()
    .then(() => fetcher({ signal: controller.signal }))
    .then((result) => {
      sessionCache.set(cacheKey, result);
      return result;
    })
    .finally(() => {
      inflightRequests.delete(cacheKey);
    });

  inflightRequests.set(cacheKey, entry);

  return {
    promise: entry.promise,
    release() {
      entry.subscribers -= 1;
      if (entry.subscribers <= 0) {
        entry.controller.abort();
        inflightRequests.delete(cacheKey);
      }
    },
  };
}

/**
 * Fetches and caches API data for the browser session, sharing in-flight requests
 * across components and cancelling active requests cleanly on unmount.
 */
export function usePortfolioData(fetcher, { key, enabled = true } = {}) {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const cacheKey = key || 'default';
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState(() => {
    if (enabled && sessionCache.has(cacheKey)) {
      return { data: sessionCache.get(cacheKey), loading: false, error: null };
    }
    return { data: null, loading: enabled, error: null };
  });

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }

    if (retryCount === 0 && sessionCache.has(cacheKey)) {
      setState({ data: sessionCache.get(cacheKey), loading: false, error: null });
      return undefined;
    }

    let isCurrent = true;
    setState((prev) => ({
      data: prev.data,
      loading: true,
      error: null,
    }));

    const subscription = subscribeToFetch(cacheKey, (opts) => fetcherRef.current(opts));

    subscription.promise
      .then((result) => {
        if (isCurrent) {
          setState({ data: result, loading: false, error: null });
        }
      })
      .catch((error) => {
        if (!isCurrent || error?.code === 'ABORTED') {
          return;
        }
        setState({ data: null, loading: false, error });
      });

    return () => {
      isCurrent = false;
      subscription.release();
    };
  }, [cacheKey, enabled, retryCount]);

  const retry = useCallback(() => {
    sessionCache.delete(cacheKey);
    setRetryCount((prev) => prev + 1);
  }, [cacheKey]);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    retry,
  };
}
