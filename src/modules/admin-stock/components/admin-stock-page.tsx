'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatNumber } from '@/shared/lib/format';
import { DataTable, FilterBar, TablePagination } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';

import { countLowStockBooks, type StockBook } from '../api/admin-stock-books-api';
import { useStockBooks, VIEW_KEY, SEARCH_KEY } from '../hooks/use-stock-books';
import { AdjustStockDialog } from './adjust-stock-dialog';
import styles from './admin-stock.module.css';
import { MovementsList } from './movements-list';
import { buildStockColumns } from './stock-columns';

const copy = messages.admin.stock;
const tableCopy = messages.admin.table;

type LowCount = { state: 'error' } | { state: 'loading' } | { state: 'ready'; value: number };

function useLowStockCount(refreshKey: number): LowCount {
  const [count, setCount] = useState<{ key: number; value: LowCount }>({
    key: -1,
    value: { state: 'loading' },
  });

  useEffect(() => {
    let isActive = true;

    countLowStockBooks()
      .then((value) => isActive && setCount({ key: refreshKey, value: { state: 'ready', value } }))
      .catch(() => isActive && setCount({ key: refreshKey, value: { state: 'error' } }));

    return () => {
      isActive = false;
    };
  }, [refreshKey]);

  return count.value;
}

function Kpi({
  label,
  isWarn = false,
  children,
}: {
  children: ReactNode;
  isWarn?: boolean;
  label: string;
}) {
  return (
    <div className={`${styles.kpi} ${isWarn ? styles.kpiWarn : ''}`}>
      <span className={styles.kpiLabel}>{label}</span>
      <b className={styles.kpiValue}>{children}</b>
    </div>
  );
}

function Unavailable() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className={styles.srOnly}>{copy.kpiUnavailable}</span>
    </>
  );
}

function StockList({ subNav }: { subNav: ReactNode }) {
  const books = useStockBooks();
  const { data, error, isFiltered, isLoading, table } = books;
  const [refreshKey, setRefreshKey] = useState(0);
  const [adjusting, setAdjusting] = useState<StockBook | null>(null);
  const [selected, setSelected] = useState<StockBook | null>(null);
  const low = useLowStockCount(refreshKey);
  const columns = useMemo(
    () =>
      buildStockColumns({
        onAdjust: setAdjusting,
        onHistory: setSelected,
        selectedId: selected?.id ?? null,
      }),
    [selected?.id],
  );
  const isInvalidFilter = error?.kind === 'validation';
  const hasOtherError = error !== null && !isInvalidFilter;

  function adjusted() {
    setRefreshKey((key) => key + 1);
    books.reload();
  }

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        {/* No export endpoint: drawn like the frame, disabled. */}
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
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.total}>
          <Unavailable />
        </Kpi>
        <Kpi isWarn label={copy.kpis.lowStock}>
          {low.state === 'loading' ? <Skeleton shape="block" size="sm" /> : null}
          {low.state === 'error' ? <Unavailable /> : null}
          {low.state === 'ready' ? formatNumber(low.value) : null}
        </Kpi>
        <Kpi isWarn label={copy.kpis.outOfStock}>
          <Unavailable />
        </Kpi>
        <Kpi label={copy.kpis.notify}>
          <Unavailable />
        </Kpi>
      </section>
      <div className={styles.two}>
        <div className={styles.panel}>
          <FilterBar
            filters={books.filters}
            onChange={table.setFilters}
            values={table.state.values}
          />
          {isInvalidFilter ? (
            <div className={styles.alertWrap}>
              <EmptyState
                action={
                  <Button
                    onClick={() => table.setFilters({ [SEARCH_KEY]: null, [VIEW_KEY]: null })}
                    variant="outline"
                  >
                    {tableCopy.clearFilters}
                  </Button>
                }
                description={messages.admin.books.invalidFilterDescription}
                icon="x"
                title={messages.admin.books.invalidFilterTitle}
                variant="error"
              />
            </div>
          ) : (
            <>
              <DataTable
                columns={columns}
                getRowKey={(book) => String(book.id)}
                isError={hasOtherError}
                isFiltered={isFiltered}
                isLoading={isLoading}
                onRetry={books.reload}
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
            </>
          )}
        </div>
        <div className={styles.panel}>
          <h3>{copy.timelineTitle}</h3>
          {selected ? (
            <>
              <p className={styles.hint}>{copy.timelineFor.replace('{title}', selected.title)}</p>
              <MovementsList bookId={selected.id} refreshKey={refreshKey} />
            </>
          ) : (
            <p className={styles.hint}>{copy.timelineHint}</p>
          )}
        </div>
      </div>
      {adjusting ? (
        <AdjustStockDialog
          book={adjusting}
          open
          onAdjusted={adjusted}
          onOpenChange={(isOpen) => {
            if (!isOpen) setAdjusting(null);
          }}
        />
      ) : null}
    </section>
  );
}

// /admin/stock. `subNav` is the books sub-navigation: the route (the app layer) passes it in, so this module does not
// import the books module. Books.ManageStock opens the page; the list itself needs Books.Edit.
export function AdminStockPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.booksManageStock}>
      <StockList subNav={subNav} />
    </RequirePermission>
  );
}
