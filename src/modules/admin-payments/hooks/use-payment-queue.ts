'use client';

import { useCallback, useEffect, useState } from 'react';

import { getAdminErrorMessage, mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import {
  countAdminPayments,
  listAdminPayments,
  type AdminPaymentList,
  type AdminPaymentStatus,
} from '../api/admin-payments-api';

// The queue holds at most this many rows on the screen (the API caps a page at 100); `more` says how many are left.
export const QUEUE_PAGE_SIZE = 100;

type Settled = {
  error: MappedAdminError | null;
  key: string;
  list: AdminPaymentList | null;
  loadedAt: number;
};

export type CountValue =
  { state: 'error' } | { state: 'loading' } | { state: 'ready'; value: number };

export type PaymentCall = () => Promise<void>;

// The kinds that become a message on the page (and a refresh of the list: someone else got there first, or the row is
// gone). Network, timeout and server errors are thrown back so the dialog stays open and the click can be repeated.
const MESSAGE_KINDS: ReadonlySet<string> = new Set([
  'business',
  'conflict',
  'forbidden',
  'not_found',
  'rate_limited',
  'validation',
]);

// GET /admin/payments for one status plus the rejected count for the summary card. A write that succeeds reloads both:
// the row leaves the queue because the API no longer lists it as Submitted. `isLoading` is derived from the key, like
// the other admin lists, so no state is set synchronously in the effect.
export function usePaymentQueue(status: AdminPaymentStatus) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [rejected, setRejected] = useState<{ key: string; value: CountValue } | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const key = `${status}|${reloadCount}`;

  useEffect(() => {
    let isActive = true;

    listAdminPayments({ page: 1, pageSize: QUEUE_PAGE_SIZE, status })
      .then((list) => {
        if (isActive) setSettled({ error: null, key, list, loadedAt: Date.now() });
      })
      .catch((cause: unknown) => {
        if (isActive) {
          setSettled({ error: mapApiError(cause), key, list: null, loadedAt: Date.now() });
        }
      });

    countAdminPayments('Rejected')
      .then((value) => {
        if (isActive) setRejected({ key, value: { state: 'ready', value } });
      })
      .catch(() => {
        if (isActive) setRejected({ key, value: { state: 'error' } });
      });

    return () => {
      isActive = false;
    };
  }, [key, status]);

  const isCurrent = settled?.key === key;
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  // Runs one write. Resolves when it is done or fully explained on the page; throws only for what may be retried.
  const perform = useCallback(
    async (call: PaymentCall) => {
      try {
        await call();
        setNotice(null);
        reload();
      } catch (cause) {
        const mapped = mapApiError(cause);

        if (!MESSAGE_KINDS.has(mapped.kind)) throw cause;

        setNotice(getAdminErrorMessage(mapped.messageKey));
        reload();
      }
    },
    [reload],
  );

  return {
    clearNotice: () => setNotice(null),
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    list: isCurrent ? (settled?.list ?? null) : null,
    loadedAt: isCurrent ? (settled?.loadedAt ?? 0) : 0,
    notice,
    perform,
    rejected: rejected?.key === key ? rejected.value : ({ state: 'loading' } as CountValue),
    reload,
    setNotice,
  };
}
