'use client';

import messages from '@/i18n/messages/ar.json';

import { BOOK_TABS, currentTab, tabValues, type BooksTab } from '../lib/books-filters';
import styles from './admin-books.module.css';

const copy = messages.admin.books;

type BooksTabsProps = {
  onChange: (values: Record<string, string | null>) => void;
  values: Record<string, string>;
};

// The seven views of the card: all, the four statuses, low stock, deleted. The URL holds the choice (?status=Published,
// ?view=lowStock), so a tab is a shareable link and the Back button works.
export function BooksTabs({ onChange, values }: BooksTabsProps) {
  const active = currentTab(values);

  return (
    <div aria-label={copy.tabsLabel} className={styles.tabs} role="group">
      {BOOK_TABS.map((tab: BooksTab) => (
        <button
          key={tab}
          aria-pressed={tab === active}
          className={styles.tab}
          onClick={() => onChange(tabValues(tab))}
          type="button"
        >
          {copy.tabs[tab]}
        </button>
      ))}
    </div>
  );
}
