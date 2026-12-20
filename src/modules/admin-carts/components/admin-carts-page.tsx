'use client';

import { useMemo, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatNumber } from '@/shared/lib/format';
import { DataTable, FilterBar, TablePagination } from '@/shared/ui/admin/data-table';

import { useAbandonedCarts } from '../hooks/use-abandoned-carts';
import styles from './admin-carts.module.css';
import { buildCartColumns } from './carts-columns';

const copy = messages.admin.abandonedCarts;

function CartsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, filters, isFiltered, isLoading, reload, table } = useAbandonedCarts();
  const columns = useMemo(() => buildCartColumns(), []);

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        {data ? (
          <p className={styles.total}>
            {copy.total.replace('{count}', formatNumber(data.totalCount))}
          </p>
        ) : null}
      </header>
      <div className={styles.panel}>
        <FilterBar filters={filters} onChange={table.setFilters} values={table.state.values} />
        <DataTable
          columns={columns}
          getRowKey={(cart) => String(cart.userId)}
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
    </section>
  );
}

// /admin/carts: Carts.View (a grantable permission, not an Admin default). `subNav` is the orders sub-navigation.
export function AdminCartsPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.cartsView}>
      <CartsList subNav={subNav} />
    </RequirePermission>
  );
}
