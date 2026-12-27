'use client';

import { useEffect, useState } from 'react';

import { ApiError } from '@/shared/lib/api';

// The API's auth limit is per minute, so a 429 without a Retry-After header waits this long.
export const DEFAULT_RETRY_WAIT_SECONDS = 60;
const TICK_MS = 1000;
const TOO_MANY_REQUESTS = 429;

// How long a 429 asks the user to wait, or null when the error is something else.
export function readRetryWaitSeconds(error: unknown): number | null {
  if (!(error instanceof ApiError) || error.status !== TOO_MANY_REQUESTS) return null;

  const seconds = Math.ceil(error.retryAfterSeconds ?? 0);

  return seconds > 0 ? seconds : DEFAULT_RETRY_WAIT_SECONDS;
}

// Locks an auth form after a 429: `remaining` counts down once a second and the form keeps its button disabled until
// it reaches zero (Ziad, 2026-12-23). `startFrom(error)` does nothing for any other error.
export function useRetryWait() {
  const [until, setUntil] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (until === null) return undefined;

    const timer = setInterval(() => {
      const left = Math.ceil((until - Date.now()) / TICK_MS);

      if (left <= 0) {
        clearInterval(timer);
        setUntil(null);
        setRemaining(0);

        return;
      }

      setRemaining(left);
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [until]);

  return {
    isWaiting: remaining > 0,
    remaining,
    startFrom(error: unknown) {
      const seconds = readRetryWaitSeconds(error);

      if (seconds === null) return;

      setRemaining(seconds);
      setUntil(Date.now() + seconds * TICK_MS);
    },
  };
}
