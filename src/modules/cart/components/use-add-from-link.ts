'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { routes } from '@/shared/config/routes';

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
// cleaned to /cart so a refresh never adds it again. A failed add still lands on the cart (the API's stock rules apply).
export function useAddFromLink(): { isAdding: boolean } {
  const params = useSearchParams();
  const router = useRouter();
  const bookId = positiveInteger(params.get(ADD_PARAM));
  const quantity = Math.min(positiveInteger(params.get(QUANTITY_PARAM)) ?? 1, MAX_QUANTITY);
  const [isDone, setDone] = useState(bookId === null);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (bookId === null || hasStarted.current) return;
    hasStarted.current = true;
    void addBook(bookId, quantity)
      .then(() => notifyCartChanged())
      .catch(() => undefined)
      .finally(() => {
        router.replace(routes.cart);
        setDone(true);
      });
  }, [bookId, quantity, router]);

  return { isAdding: !isDone };
}
