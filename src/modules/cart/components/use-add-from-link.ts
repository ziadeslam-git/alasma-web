'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';

import { addBook } from '../api/cart-api';
import { notifyCartChanged } from '../cart-events';

const ADD_PARAM = 'add';
const QUANTITY_PARAM = 'qty';
const MAX_QUANTITY = 20;

function positiveInteger(value: string | null): number | null {
  if (!value || !/^\d{1,9}$/.test(value)) return null;
  const parsed = Number(value);

  return parsed > 0 ? parsed : null;
}

// The «your book is back» email links to /cart?add=<bookId>&qty=<n>. The link adds that book once, then the address is
// cleaned to /cart so a refresh never adds it again. A failed add still lands on the cart, which
// says why the book is not in it.
export function useAddFromLink(): { failure: string | null; isAdding: boolean } {
  const params = useSearchParams();
  const router = useRouter();
  const bookId = positiveInteger(params.get(ADD_PARAM));
  const quantity = Math.min(positiveInteger(params.get(QUANTITY_PARAM)) ?? 1, MAX_QUANTITY);
  const [isDone, setDone] = useState(bookId === null);
  const [failure, setFailure] = useState<string | null>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (bookId === null || hasStarted.current) return;
    hasStarted.current = true;
    void addBook(bookId, quantity)
      .then(() => notifyCartChanged())
      .catch((cause: unknown) =>
        setFailure(cause instanceof ApiError ? getApiErrorMessage(cause) : messages.cart.error),
      )
      .finally(() => {
        router.replace(routes.cart);
        setDone(true);
      });
  }, [bookId, quantity, router]);

  return { failure, isAdding: !isDone };
}
