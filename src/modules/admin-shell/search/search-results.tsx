'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import type { IconName } from '@/shared/icons/icon-registry';
import { Icon } from '@/shared/ui/icon';

import styles from './admin-search.module.css';
import type { QuickAction, SearchGroupKey, SearchRow } from './search-index';

const copy = messages.admin.search;

export type SearchSection = { key: SearchGroupKey; rows: SearchRow[]; total?: number };

const ICONS: Record<SearchGroupKey, IconName> = {
  authors: 'user',
  books: 'book',
  customers: 'users',
  orders: 'list',
  pages: 'grid',
  settings: 'settings',
};

type SearchResultsProps = {
  errorMessage: string | null;
  isLoading: boolean;
  isSearching: boolean;
  onNavigate: () => void;
  onRetry: () => void;
  query: string;
  quickActions: readonly QuickAction[];
  sections: readonly SearchSection[];
  total: number;
};

// The scrolling part of the sheet (design .ax__res): quick actions before a search, then the grouped rows.
export function SearchResults({
  errorMessage,
  isLoading,
  isSearching,
  onNavigate,
  onRetry,
  query,
  quickActions,
  sections,
  total,
}: SearchResultsProps) {
  const isSettled = isSearching && !isLoading && !errorMessage;

  return (
    <div className={styles.results}>
      <p className={isLoading ? styles.status : styles.srOnly} role="status">
        {isLoading ? copy.loading : null}
        {isSettled ? copy.resultsStatus.replace('{count}', String(total)) : null}
      </p>
      {errorMessage ? (
        <div className={styles.none} role="alert">
          <span>{errorMessage}</span>
          <button className={styles.chip} onClick={onRetry} type="button">
            {copy.retry}
          </button>
        </div>
      ) : null}
      {!isSearching && quickActions.length > 0 ? (
        <>
          <h3 className={styles.section}>{copy.quickTitle}</h3>
          <div className={styles.chips}>
            {quickActions.map((action) => (
              <Link
                className={styles.chip}
                data-search-result
                href={action.href}
                key={action.href}
                onClick={onNavigate}
              >
                <Icon name={action.icon} size="sm" />
                {action.label}
              </Link>
            ))}
          </div>
        </>
      ) : null}
      {sections.map((section) => (
        <section aria-label={copy.groups[section.key]} key={section.key}>
          <h3 className={styles.section}>
            {copy.groups[section.key]}
            <em>{section.total}</em>
          </h3>
          {section.rows.map((row) => (
            <Link
              className={styles.item}
              data-search-result
              href={row.href}
              key={row.key}
              onClick={onNavigate}
            >
              <span className={styles.icon} data-group={section.key}>
                <Icon name={ICONS[section.key]} size="sm" />
              </span>
              <span className={styles.text}>
                <b>{row.title}</b>
                <small>{row.sub}</small>
              </span>
              <span className={styles.badge}>{row.badge}</span>
            </Link>
          ))}
        </section>
      ))}
      {isSettled && total === 0 ? (
        <div className={styles.none}>
          <Icon name="search" />
          <b>{copy.noneTitle.replace('{query}', query)}</b>
          <span>{copy.noneHint}</span>
        </div>
      ) : null}
    </div>
  );
}
