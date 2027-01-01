'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { DataTable, FilterBar, TablePagination } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';
import { EmptyState } from '@/shared/ui/empty-state';
import { ExportButton } from '@/shared/lib/export/export-button';

import { useAdminOrders } from '../hooks/use-admin-orders';
import { exportOrders } from '../lib/export-orders';
import { toAdminOrdersQuery } from '../lib/orders-filters';
import styles from './admin-orders.module.css';
import {
  closedOrderHref,
  INTENT_PARAM,
  ORDER_PARAM,
  orderModalHref,
  toOrderIntent,
} from '../lib/order-modal';
import { AdminOrderDetailsPage } from './admin-order-details-page';
import { ORDER_COLUMNS } from './orders-columns';
import { OrdersKpis } from './orders-kpis';
import { OrdersSubNav } from './orders-sub-nav';

const copy = messages.admin.orders;
const tableCopy = messages.admin.table;

function OrdersList() {
  const orders = useAdminOrders();
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const openOrderId = searchParams.get(ORDER_PARAM);
  // The sheet closes at once; the URL catches up in the background (the replace re-renders a slow admin route).
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const isSheetOpen = openOrderId !== null && openOrderId !== dismissedId;

  // Once the URL has caught up (no order), forget the dismissal so the same order can be opened again.
  if (openOrderId === null && dismissedId !== null) setDismissedId(null);
  const { data, error, isFiltered, isLoading, table } = orders;
  const rows = data?.items ?? [];
  // A 400 is the API refusing a filter: say so, and offer the way out. It is not a crash and not "no data".
  const isInvalidFilter = error?.kind === 'validation';
  const hasOtherError = error !== null && !isInvalidFilter;

  return (
    <section className={styles.page}>
      <OrdersSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <ExportButton
            className={styles.exportButton}
            label={copy.export}
            run={() => exportOrders(toAdminOrdersQuery(table.state))}
          />
        </div>
      </header>
      <OrdersKpis />
      <div className={styles.panel}>
        <FilterBar
          filters={orders.filters}
          onChange={table.setFilters}
          values={table.state.values}
        />
        {orders.zonesFailed ? (
          <p className={styles.note} role="status">
            {copy.zonesError}
          </p>
        ) : null}
        {isInvalidFilter ? (
          <div className={styles.alertWrap}>
            <EmptyState
              action={
                <Button
                  onClick={() =>
                    table.setFilters({
                      from: null,
                      paymentMethod: null,
                      q: null,
                      status: null,
                      to: null,
                      zoneId: null,
                    })
                  }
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
              columns={ORDER_COLUMNS}
              getRowHref={(order) => orderModalHref(search, order.orderId)}
              getRowKey={(order) => order.orderId}
              isError={hasOtherError}
              isFiltered={isFiltered}
              isLoading={isLoading}
              onRetry={orders.reload}
              rows={rows}
              skeletonRows={table.state.pageSize}
            />
            {data && rows.length > 0 ? (
              <TablePagination
                buildHref={table.buildHref}
                onPageSizeChange={table.setPageSize}
                pagination={{
                  hasNext: data.hasNextPage ?? false,
                  page: data.page,
                  pageSize: data.pageSize,
                  total: data.totalCount,
                }}
                rowsOnPage={rows.length}
                showPageSize={false}
              />
            ) : null}
          </>
        )}
      </div>
      <Modal
        closeLabel={copy.sheetClose}
        onOpenChange={(open) => {
          if (open) return;
          setDismissedId(openOrderId);
          router.replace(closedOrderHref(search), { scroll: false });
        }}
        open={isSheetOpen}
        size="lg"
        title={copy.sheetTitle}
      >
        {isSheetOpen && openOrderId ? (
          <>
            <Link className={styles.fullPageLink} href={`/admin/orders/${openOrderId}`}>
              {copy.openFullPage}
            </Link>
            <AdminOrderDetailsPage
              embedded
              id={openOrderId}
              intent={toOrderIntent(searchParams.get(INTENT_PARAM))}
              key={`${openOrderId}:${searchParams.get(INTENT_PARAM) ?? ''}`}
            />
          </>
        ) : null}
      </Modal>
    </section>
  );
}

// /admin/orders. The list (and its requests) is created only after the permission check passes.
export function AdminOrdersPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.ordersView}>
      <OrdersList />
    </RequirePermission>
  );
}
