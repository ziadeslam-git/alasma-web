import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/lib/api';

import { DEFAULT_RETRY_WAIT_SECONDS, readRetryWaitSeconds, useRetryWait } from './use-retry-wait';

const tooMany = (retryAfterSeconds?: number) =>
  new ApiError({ kind: 'problem', retryAfterSeconds, status: 429 });

afterEach(() => vi.useRealTimers());

describe('readRetryWaitSeconds', () => {
  it('reads Retry-After of a 429, falls back to a minute, ignores other errors', () => {
    expect(readRetryWaitSeconds(tooMany(12))).toBe(12);
    expect(readRetryWaitSeconds(tooMany())).toBe(DEFAULT_RETRY_WAIT_SECONDS);
    expect(readRetryWaitSeconds(new ApiError({ kind: 'problem', status: 400 }))).toBeNull();
    expect(readRetryWaitSeconds(new Error('x'))).toBeNull();
  });
});

describe('useRetryWait', () => {
  it('counts down once a second and unlocks at zero', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useRetryWait());

    expect(result.current.isWaiting).toBe(false);

    act(() => result.current.startFrom(tooMany(3)));
    expect(result.current.isWaiting).toBe(true);
    expect(result.current.remaining).toBe(3);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remaining).toBe(2);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.isWaiting).toBe(false);
  });

  it('does nothing for an error that is not a 429', () => {
    const { result } = renderHook(() => useRetryWait());

    act(() => result.current.startFrom(new ApiError({ kind: 'problem', status: 401 })));
    expect(result.current.isWaiting).toBe(false);
  });
});
