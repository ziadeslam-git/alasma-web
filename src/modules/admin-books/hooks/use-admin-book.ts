'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getAdminBook, type AdminBookDetails } from '../api/admin-book-form-api';

type Settled = { book: AdminBookDetails | null; error: MappedAdminError | null; id: number };

// GET /admin/books/{id}. After a save the page keeps the book the API answered with (new rowVersion included), so
// nothing is read twice; `replace` puts it in.
export function useAdminBook(id: number) {
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    let isActive = true;

    getAdminBook(id)
      .then((book) => {
        if (isActive) setSettled({ book, error: null, id });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ book: null, error: mapApiError(cause), id });
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  const isCurrent = settled?.id === id;

  return {
    book: isCurrent ? (settled?.book ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    replace: (book: AdminBookDetails) => setSettled({ book, error: null, id }),
  };
}
