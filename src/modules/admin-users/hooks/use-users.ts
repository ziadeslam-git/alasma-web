'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import { listUsers, type UserList, type UsersExportQuery, type UsersQuery } from '../api/users-api';
import { ROLE_FILTERS, TEAM_ROLES } from '../lib/user-rules';

export const ROLE_KEY = 'role';
export const STATUS_KEY = 'isActive';
export const SEARCH_KEY = 'q';
export const STATUS_VALUES = ['true', 'false'] as const;

type Role = (typeof ROLE_FILTERS)[number];

// The customers page lists every role and starts with all of them; the team page lists the staff roles only and starts
// with `defaultRole` (the URL holds a role only when it differs).
export type UsersScope = { defaultRole?: Role; roles?: readonly Role[] };

// The team page: the staff roles, starting with the Admin accounts.
export const TEAM_SCOPE: UsersScope = { defaultRole: 'Admin', roles: TEAM_ROLES };

function isRole(value: string | undefined, roles: readonly Role[]): value is Role {
  return roles.some((role) => role === value);
}

export function toUsersQuery(state: TableState, scope: UsersScope = {}): UsersQuery {
  const query: UsersQuery = { page: state.page, pageSize: state.pageSize };
  const role = state.values[ROLE_KEY];
  const status = state.values[STATUS_KEY];
  const text = state.values[SEARCH_KEY]?.trim();

  if (isRole(role, scope.roles ?? ROLE_FILTERS)) query.role = role;
  else if (scope.defaultRole) query.role = scope.defaultRole;
  if (status === 'true') query.isActive = true;
  if (status === 'false') query.isActive = false;
  if (text) query.q = text;

  return query;
}

// The export takes the same search, role and status as the list, without the page.
export function toExportQuery(state: TableState): UsersExportQuery {
  const { isActive, q, role } = toUsersQuery(state);

  return {
    ...(isActive === undefined ? {} : { isActive }),
    ...(q ? { q } : {}),
    ...(role ? { role } : {}),
  };
}

type Settled = { data: UserList | null; error: MappedAdminError | null; key: string };

// URL state (q, role, isActive, page) -> one request to GET /admin/users. `isLoading` comes from the last answer's key.
// Nothing here logs: the answer holds names, emails and phones.
export function useUsers(scope: UsersScope = {}) {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: ROLE_KEY,
        label: ROLE_KEY,
        options: (scope.roles ?? ROLE_FILTERS).map((value) => ({ label: value, value })),
        type: 'select',
      },
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: STATUS_VALUES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      { key: SEARCH_KEY, label: SEARCH_KEY, type: 'text' },
    ],
    // The scope is a constant of the page that calls this hook.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toUsersQuery(table.state, scope));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listUsers(JSON.parse(queryText) as UsersQuery)
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key });
      });

    return () => {
      isActive = false;
    };
  }, [key, queryText]);

  const isCurrent = settled?.key === key;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isFiltered: table.isFiltered,
    isLoading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
    table,
  };
}
