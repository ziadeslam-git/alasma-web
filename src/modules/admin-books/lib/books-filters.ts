import messages from '@/i18n/messages/ar.json';
import type { FilterDef, SelectOption, TableState } from '@/shared/ui/admin/data-table';

import type { AdminBooksQuery, AdminBookStatus } from '../api/admin-books-api';

export const SEARCH_KEY = 'q';
export const STATUS_KEY = 'status';
// The two tabs that are not a status: books under their alert threshold, and books that were soft-deleted.
export const VIEW_KEY = 'view';
export const VIEW_LOW_STOCK = 'lowStock';
export const VIEW_DELETED = 'deleted';

const copy = messages.admin.books;
const statusLabels = messages.admin.status.book;

// The API's enum names, in the order of the tabs. A number or an unknown name never reaches the server.
export const BOOK_STATUSES: readonly AdminBookStatus[] = [
  'Published',
  'Draft',
  'Hidden',
  'OutOfPrint',
];

export type BooksTab = 'all' | AdminBookStatus | typeof VIEW_LOW_STOCK | typeof VIEW_DELETED;

export const BOOK_TABS: readonly BooksTab[] = [
  'all',
  ...BOOK_STATUSES,
  VIEW_LOW_STOCK,
  VIEW_DELETED,
];

const statusOptions: SelectOption[] = BOOK_STATUSES.map((value) => ({
  label: statusLabels[value],
  value,
}));

const viewOptions: SelectOption[] = [
  { label: copy.tabs.lowStock, value: VIEW_LOW_STOCK },
  { label: copy.tabs.deleted, value: VIEW_DELETED },
];

// What the URL may hold. The filter row draws the search and the status select; `view` is driven by the tabs.
export function buildUrlFilters(): FilterDef[] {
  return [
    { key: SEARCH_KEY, label: copy.searchLabel, placeholder: copy.searchPlaceholder, type: 'text' },
    { key: STATUS_KEY, label: copy.statusFilter, options: statusOptions, type: 'status' },
    { key: VIEW_KEY, label: copy.tabsLabel, options: viewOptions, type: 'select' },
  ];
}

// The filters the bar shows (everything but the tab-driven view).
export function barFilters(filters: readonly FilterDef[]): FilterDef[] {
  return filters.filter((filter) => !('key' in filter) || filter.key !== VIEW_KEY);
}

export function currentTab(values: Record<string, string>): BooksTab {
  if (values[VIEW_KEY] === VIEW_LOW_STOCK) return VIEW_LOW_STOCK;
  if (values[VIEW_KEY] === VIEW_DELETED) return VIEW_DELETED;

  return (values[STATUS_KEY] as AdminBookStatus | undefined) ?? 'all';
}

// A tab -> the URL values it sets (the others are cleared).
export function tabValues(tab: BooksTab): Record<string, string | null> {
  if (tab === VIEW_LOW_STOCK || tab === VIEW_DELETED) {
    return { [STATUS_KEY]: null, [VIEW_KEY]: tab };
  }

  return { [STATUS_KEY]: tab === 'all' ? null : tab, [VIEW_KEY]: null };
}

// TableState -> the API query.
export function toAdminBooksQuery(state: TableState): AdminBooksQuery {
  const { values } = state;
  const query: AdminBooksQuery = { page: state.page, pageSize: state.pageSize };

  if (values[STATUS_KEY]) query.status = values[STATUS_KEY] as AdminBookStatus;
  if (values[VIEW_KEY] === VIEW_LOW_STOCK) query.lowStock = true;
  if (values[VIEW_KEY] === VIEW_DELETED) query.includeDeleted = true;
  if (values[SEARCH_KEY]) query.q = values[SEARCH_KEY].slice(0, 100);

  return query;
}
