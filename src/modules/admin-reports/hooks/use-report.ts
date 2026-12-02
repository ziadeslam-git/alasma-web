'use client';

import { useEffect, useRef, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getReport, type ReportData } from '../api/reports-api';
import { toSearch, type ReportQuery } from '../lib/reports';

type Settled = { data: ReportData | null; error: MappedAdminError | null; token: string };

// One request per applied query (and per retry): the report is read when the user picks it or presses "show", never
// while typing and never on a timer. `isLoading` is derived: the last answer belongs to an older token.
export function useReport(query: ReportQuery, isActive: boolean) {
  const [retries, setRetries] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const queryRef = useRef(query);
  const token = `${toSearch(query)}#${retries}`;

  useEffect(() => {
    queryRef.current = query;
  });

  useEffect(() => {
    if (!isActive) return undefined;

    let isCurrentRequest = true;

    getReport(queryRef.current)
      .then((data) => {
        if (isCurrentRequest) setSettled({ data, error: null, token });
      })
      .catch((cause: unknown) => {
        if (isCurrentRequest) setSettled({ data: null, error: mapApiError(cause), token });
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [isActive, token]);

  const isCurrent = settled?.token === token;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: isActive && !isCurrent,
    retry: () => setRetries((count) => count + 1),
  };
}
