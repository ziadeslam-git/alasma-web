'use client';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { DataTable, FilterBar, TablePagination } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';

import { useAdminBooks } from '../hooks/use-admin-books';
import { barFilters, VIEW_DELETED, currentTab } from '../lib/books-filters';
import styles from './admin-books.module.css';
import { BOOK_COLUMNS } from './books-columns';
import { BooksKpis } from './books-kpis';
import { BooksSubNav } from './books-sub-nav';
import { BooksTabs } from './books-tabs';

const copy = messages.admin.books;
const tableCopy = messages.admin.table;

function BooksList() {
  const books = useAdminBooks();
  const canCreate = useCan(ADMIN_PERMISSIONS.booksCreate);
  const { data, error, isFiltered, isLoading, table } = books;
  const isDeletedTab = currentTab(table.state.values) === VIEW_DELETED;
  // The API has includeDeleted (live and deleted together) but no "deleted only": the tab keeps the deleted rows.
  const rows = (data?.items ?? []).filter((book) => !isDeletedTab || book.isDeleted);
  const isInvalidFilter = error?.kind === 'validation';
  const hasOtherError = error !== null && !isInvalidFilter;

  return (
    <section className={styles.page}>
      <BooksSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          {/* The create form is task 14: the button keeps the frame's dark pill, disabled until that page exists. */}
          {canCreate ? (
            <button
              aria-disabled="true"
              className={styles.addButton}
              disabled
              title={copy.soon}
              type="button"
            >
              <Icon name="plus" size="sm" />
              {copy.add}
            </button>
          ) : null}
        </div>
      </header>
      <BooksKpis />
      <div className={styles.panel}>
        <div className={styles.toolbarTop}>
          <BooksTabs onChange={table.setFilters} values={table.state.values} />
          {/* No export endpoint: drawn at the end of the toolbar like the frame, disabled. */}
          <button
            aria-disabled="true"
            className={styles.exportButton}
            disabled
            title={copy.soon}
            type="button"
          >
            <Icon name="list" size="sm" />
            {copy.export}
          </button>
        </div>
        <FilterBar
          filters={barFilters(books.filters)}
          onChange={table.setFilters}
          values={table.state.values}
        />
        {isInvalidFilter ? (
          <div className={styles.alertWrap}>
            <EmptyState
              action={
                <Button
                  onClick={() => table.setFilters({ q: null, status: null, view: null })}
                  variant="outline"
                >
                  {tableCopy.clearFilters}
                </Button>
              }
              description={copy.invalidFilterDescription}
              icon="x"
              title={copy.invalidFilterTitle}
              variant="error"
            />
          </div>
        ) : (
          <>
            <DataTable
              columns={BOOK_COLUMNS}
              getRowKey={(book) => String(book.id)}
              isError={hasOtherError}
              isFiltered={isFiltered}
              isLoading={isLoading}
              onRetry={books.reload}
              rows={rows}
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
          </>
        )}
      </div>
    </section>
  );
}

// /admin/books. The list (and its requests) is created only after the permission check passes: Books.Edit.
export function AdminBooksPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.booksEdit}>
      <BooksList />
    </RequirePermission>
  );
}
