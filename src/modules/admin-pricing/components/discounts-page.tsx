'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  listAdminBooks,
  type AdminBookListItem,
  type AdminBooksQuery,
} from '@/modules/admin-books';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import {
  DataTable,
  FilterBar,
  TablePagination,
  type DataTableColumn,
  type FilterDef,
  type TableState,
} from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { useTableList } from '../hooks/use-table-list';
import { DiscountForm } from './discount-form';
import styles from './pricing.module.css';
import { PricingSubNav } from './pricing-sub-nav';

const copy = messages.admin.pricing;
const discountsCopy = copy.discounts;
const SEARCH_KEY = 'q';
const MAX_SEARCH = 100;

const FILTERS: FilterDef[] = [
  {
    key: SEARCH_KEY,
    label: discountsCopy.searchLabel,
    placeholder: discountsCopy.searchLabel,
    type: 'text',
  },
];

function toQuery(state: TableState): AdminBooksQuery {
  const query: AdminBooksQuery = { page: state.page, pageSize: state.pageSize };
  const search = state.values[SEARCH_KEY];

  if (search) query.q = search.slice(0, MAX_SEARCH);

  return query;
}

function DiscountsList() {
  const { show } = useToast();
  const list = useTableList(FILTERS, toQuery, listAdminBooks);
  const { data, error, isFiltered, isLoading, reload, table } = list;
  const [editing, setEditing] = useState<AdminBookListItem | null>(null);

  const columns: DataTableColumn<AdminBookListItem>[] = [
    {
      cell: (book) => (
        <div className={styles.cellBook}>
          <div>
            <b>{book.title}</b>
            <small dir="ltr">{book.internalCode}</small>
          </div>
        </div>
      ),
      header: discountsCopy.columns.book,
      id: 'book',
      isPrimary: true,
    },
    { cell: (book) => formatMoney(book.price), header: discountsCopy.columns.price, id: 'price' },
    {
      cell: (book) => <b>{formatNumber(book.discountPercent)} %</b>,
      header: discountsCopy.columns.discount,
      id: 'discount',
    },
    {
      cell: (book) => (
        <div className={styles.actionsRow}>
          <button
            aria-label={`${discountsCopy.editPrice} ${book.title}`}
            className={styles.iconButton}
            onClick={() => setEditing(book)}
            type="button"
          >
            <Icon name="settings" size="sm" />
          </button>
        </div>
      ),
      header: discountsCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];

  return (
    <section className={styles.page}>
      <PricingSubNav current="discounts" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{discountsCopy.title}</h1>
          <p className={styles.subtitle}>{discountsCopy.subtitle}</p>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <FilterBar filters={FILTERS} onChange={table.setFilters} values={table.state.values} />
          <DataTable
            columns={columns}
            getRowKey={(book) => String(book.id)}
            isError={error !== null}
            isFiltered={isFiltered}
            isLoading={isLoading}
            onRetry={reload}
            rows={data?.items ?? []}
            skeletonRows={table.state.pageSize}
          />
          {data && data.items.length > 0 ? (
            <TablePagination
              buildHref={table.buildHref}
              onPageSizeChange={table.setPageSize}
              pagination={{
                hasNext: data.hasNextPage ?? false,
                page: data.page,
                pageSize: data.pageSize,
                total: data.totalCount,
              }}
              rowsOnPage={data.items.length}
              showPageSize={false}
            />
          ) : null}
        </div>
        <DiscountForm
          key={editing?.id ?? 'none'}
          book={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            setEditing(null);
            reload();
          }}
        />
      </div>
    </section>
  );
}

// /admin/discounts: Books.EditPrice. The same PATCH price operation as the book screen, from one table.
export function DiscountsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.booksEditPrice}>
      <DiscountsList />
    </RequirePermission>
  );
}
