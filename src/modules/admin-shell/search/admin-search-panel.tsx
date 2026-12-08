'use client';

import { usePathname } from 'next/navigation';
import { useRef, useState, type KeyboardEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS, type AdminPermission } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { Icon } from '@/shared/ui/icon';

import { buildSheetEntries } from '../nav/sheet-groups';
import type { NavEntry } from '../nav/use-admin-nav';
import { hasPermission } from '../permissions';
import styles from './admin-search.module.css';
import { SEARCH_MAX_LENGTH, SEARCH_MIN_LENGTH } from './search-api';
import {
  buildPageRows,
  buildQuickActions,
  buildSettingRows,
  matchRows,
  type SearchGroupKey,
} from './search-index';
import { SearchResults, type SearchSection } from './search-results';
import { toDataRows, type DataGroupKey } from './search-rows';
import { useAdminSearch } from './use-admin-search';

const copy = messages.admin.search;
const ROWS_IN_ALL = 4;
const RESULT_SELECTOR = '[data-search-result]';

// The permission of each group's admin list, the same ones the API checks.
const DATA_GROUPS: readonly { key: DataGroupKey; permission: AdminPermission }[] = [
  { key: 'orders', permission: ADMIN_PERMISSIONS.ordersView },
  { key: 'books', permission: ADMIN_PERMISSIONS.booksEdit },
  { key: 'customers', permission: ADMIN_PERMISSIONS.usersView },
  { key: 'authors', permission: ADMIN_PERMISSIONS.authorsManage },
];

type Tab = 'all' | SearchGroupKey;

export function AdminSearchPanel({
  entries,
  onClose,
  titleId,
}: {
  entries: readonly NavEntry[];
  onClose: () => void;
  titleId: string;
}) {
  const { user } = useAuth();
  const pathname = usePathname() ?? '';
  const [text, setText] = useState('');
  const [tab, setTab] = useState<Tab>('all');
  const panel = useRef<HTMLDivElement>(null);

  const permissions = user?.permissions ?? [];
  const allowed = DATA_GROUPS.filter((group) => hasPermission(permissions, group.permission));
  const query = text.trim();
  const isSearching = query.length >= SEARCH_MIN_LENGTH;
  const { data, error, isLoading, retry } = useAdminSearch(
    isSearching && allowed.length > 0 ? query : null,
  );

  const sheet = buildSheetEntries(entries, pathname, permissions);
  const dataRows = data ? toDataRows(data) : null;
  const sections: SearchSection[] = [
    ...allowed.map(({ key }) => ({ key, rows: dataRows?.[key] ?? [] })),
    { key: 'pages', rows: matchRows(buildPageRows(sheet), query, copy.groups.pages) },
    { key: 'settings', rows: matchRows(buildSettingRows(sheet), query, copy.setting) },
  ];
  const total = sections.reduce((sum, section) => sum + section.rows.length, 0);
  const shown = isSearching
    ? sections
        .filter((section) => (tab === 'all' || tab === section.key) && section.rows.length > 0)
        .map((section) => ({
          key: section.key,
          rows: tab === 'all' ? section.rows.slice(0, ROWS_IN_ALL) : section.rows,
          total: section.rows.length,
        }))
    : [];
  // A count is shown only once there is an answer: "0" while loading or after a failure would be a wrong claim.
  const hasCounts = isSearching && !error && (!isLoading || data !== null);
  const tabs: { key: Tab; count: number }[] = [
    { count: total, key: 'all' },
    ...sections.map((section) => ({ count: section.rows.length, key: section.key })),
  ];

  // Arrows walk the results from the field and back; Enter in the field opens the first one.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const results = [...(panel.current?.querySelectorAll<HTMLElement>(RESULT_SELECTOR) ?? [])];
    const input = panel.current?.querySelector('input');
    const index = results.indexOf(event.target as HTMLElement);
    const isInInput = event.target === input;

    // A search field keeps the first Escape to clear itself; here one Escape closes the sheet.
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === 'Enter' && isInInput) {
      event.preventDefault();
      results[0]?.click();
      return;
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (!isInInput && index === -1) return;

    event.preventDefault();
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;

    if (next < 0) input?.focus();
    else results[Math.min(next, results.length - 1)]?.focus();
  }

  return (
    <div className={styles.panel} data-admin-search onKeyDown={onKeyDown} ref={panel}>
      <h2 className={styles.srOnly} id={titleId}>
        {copy.title}
      </h2>
      <div className={styles.bar}>
        <label className={styles.field}>
          <Icon name="search" />
          <input
            aria-label={copy.input}
            autoComplete="off"
            data-autofocus
            maxLength={SEARCH_MAX_LENGTH}
            onChange={(event) => {
              setText(event.target.value);
              setTab('all');
            }}
            placeholder={copy.placeholder}
            type="search"
            value={text}
          />
        </label>
        <button aria-label={copy.close} className={styles.close} onClick={onClose} type="button">
          <Icon name="x" />
        </button>
      </div>
      <div aria-label={copy.tabsLabel} className={styles.tabs} role="group">
        {tabs.map((entry) => (
          <button
            aria-pressed={tab === entry.key}
            className={styles.tab}
            key={entry.key}
            onClick={() => setTab(entry.key)}
            type="button"
          >
            {copy.groups[entry.key]}
            {hasCounts ? <em>{entry.count}</em> : null}
          </button>
        ))}
      </div>
      <SearchResults
        errorMessage={error ? getAdminErrorMessage(error.messageKey) : null}
        isLoading={isLoading}
        isSearching={isSearching}
        onNavigate={onClose}
        onRetry={retry}
        query={query}
        quickActions={buildQuickActions(sheet)}
        sections={shown}
        total={total}
      />
      <button aria-label={copy.closeHandle} className={styles.grab} onClick={onClose} type="button">
        <i />
      </button>
    </div>
  );
}
