'use client';

import { useCallback, useRef, useState } from 'react';

import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';

// One book operation at a time per card: `run` shows pending, keeps the Arabic message of a failure, and never starts
// a second call while one is in flight (a ref, because two clicks in one tick both see the old state).
export function useBookOperation() {
  const inFlight = useRef(false);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async <T>(operation: () => Promise<T>): Promise<T | undefined> => {
    if (inFlight.current) return undefined;

    inFlight.current = true;
    setPending(true);
    setError(null);

    try {
      return await operation();
    } catch (cause) {
      setError(getAdminErrorMessage(mapApiError(cause).messageKey));

      return undefined;
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }, []);

  return { clearError: () => setError(null), error, isPending, run };
}
