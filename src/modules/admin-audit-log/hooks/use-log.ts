'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import {
  listAuditLogs,
  listStaffOptions,
  type AuditExportQuery,
  type StaffOption,
  listEmailLog,
  type AuditList,
  type AuditQuery,
  type EmailList,
  type EmailQuery,
} from '../api/audit-api';
import {
  AUDIT_ACTIONS,
  EMAIL_STATUSES,
  isAuditAction,
  isEmailStatus,
  isLogView,
  MAX_RANGE_DAYS,
  type LogView,
} from '../lib/log-view';

export const VIEW_KEY = 'view';
export const ENTITY_KEY = 'entity';
export const SEARCH_KEY = 'q';
export const USER_KEY = 'userId';
export const ACTION_KEY = 'action';
export const STATUS_KEY = 'status';
export const FROM_KEY = 'from';
export const TO_KEY = 'to';

export function viewOf(state: TableState): LogView {
  const value = state.values[VIEW_KEY];

  return isLogView(value) ? value : 'audit';
}

function rangeOf(state: TableState) {
  const from = state.values[FROM_KEY];
  const to = state.values[TO_KEY];

  return { ...(from ? { from } : {}), ...(to ? { to } : {}) };
}

export function toAuditQuery(state: TableState): AuditQuery {
  const query: AuditQuery = { page: state.page, pageSize: state.pageSize, ...rangeOf(state) };
  const entity = state.values[ENTITY_KEY]?.trim();
  const action = state.values[ACTION_KEY];
  const text = state.values[SEARCH_KEY]?.trim();
  const userId = Number(state.values[USER_KEY]);

  if (entity) query.entity = entity;
  if (isAuditAction(action)) query.action = action;
  if (text) query.q = text;
  if (Number.isInteger(userId) && userId > 0) query.userId = userId;

  return query;
}

// The export takes the same filters as the list, without the page.
export function toAuditExportQuery(state: TableState): AuditExportQuery {
  const query = toAuditQuery(state);

  return {
    ...(query.action ? { action: query.action } : {}),
    ...(query.entity ? { entity: query.entity } : {}),
    ...(query.from ? { from: query.from } : {}),
    ...(query.q ? { q: query.q } : {}),
    ...(query.to ? { to: query.to } : {}),
    ...(query.userId ? { userId: query.userId } : {}),
  };
}

export function toEmailQuery(state: TableState): EmailQuery {
  const query: EmailQuery = { page: state.page, pageSize: state.pageSize, ...rangeOf(state) };
  const status = state.values[STATUS_KEY];

  if (isEmailStatus(status)) query.status = status;

  return query;
}

type Settled<T> = { data: T | null; error: MappedAdminError | null; key: string };

// One answer for the view the URL names. The other view's filters are not sent.
function useLoad<T>(load: (() => Promise<T>) | null, key: string) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const fullKey = `${reloadCount}|${load ? 'on' : 'off'}|${key}`;

  useEffect(() => {
    if (!load) return;

    let isActive = true;

    load()
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key: fullKey });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key: fullKey });
      });

    return () => {
      isActive = false;
    };
    // `load` is rebuilt every render; the key says when the query really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const isCurrent = settled?.key === fullKey;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: load !== null && !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
  };
}

// The staff of the "who" filter, read once. An empty list hides the filter.
function useStaff() {
  const [staff, setStaff] = useState<readonly StaffOption[]>([]);

  useEffect(() => {
    let isActive = true;

    listStaffOptions()
      .then((options) => isActive && setStaff(options))
      .catch(() => undefined);

    return () => {
      isActive = false;
    };
  }, []);

  return staff;
}

// URL state (view, entity, action, status, from, to, page) -> one request to the audit log or the email log.
export function useLogs() {
  const filters = useMemo<FilterDef[]>(
    () => [
      { key: VIEW_KEY, label: VIEW_KEY, type: 'text' },
      { key: ENTITY_KEY, label: ENTITY_KEY, type: 'text' },
      { key: SEARCH_KEY, label: SEARCH_KEY, type: 'text' },
      { key: USER_KEY, label: USER_KEY, type: 'text' },
      {
        key: ACTION_KEY,
        label: ACTION_KEY,
        options: AUDIT_ACTIONS.map((value) => ({ label: value, value })),
        type: 'status',
      },
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: EMAIL_STATUSES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      {
        fromKey: FROM_KEY,
        label: FROM_KEY,
        maxDays: MAX_RANGE_DAYS,
        toKey: TO_KEY,
        type: 'dateRange',
      },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const staff = useStaff();
  const view = viewOf(table.state);
  const auditQuery = toAuditQuery(table.state);
  const emailQuery = toEmailQuery(table.state);
  const audit = useLoad<AuditList>(
    view === 'audit' ? () => listAuditLogs(auditQuery) : null,
    `a|${JSON.stringify(auditQuery)}`,
  );
  const emails = useLoad<EmailList>(
    view === 'emails' ? () => listEmailLog(emailQuery) : null,
    `e|${JSON.stringify(emailQuery)}`,
  );

  return { audit, emails, isFiltered: table.isFiltered, staff, table, view };
}
