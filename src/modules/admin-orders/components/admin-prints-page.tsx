'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { DataTable, FilterBar, TablePagination } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Modal } from '@/shared/ui/modal';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import { getAdminOrder } from '../api/admin-order-details-api';
import type { AdminOrderListItem } from '../api/admin-orders-api';
import { useAdminOrder } from '../hooks/use-admin-order';
import { useAdminOrders } from '../hooks/use-admin-orders';
import { ORDER_PARAM } from '../lib/order-modal';
import { printFailureMessage } from '../lib/print-actions';
import { getPrintableDocuments } from '../lib/printable-documents';
import listStyles from './admin-orders.module.css';
import printStyles from './admin-prints.module.css';
import { buildDocumentColumns } from './documents-columns';
import styles from './order-details.module.css';
import { OrdersSubNav } from './orders-sub-nav';
import { openAllDocuments, PrintSheets } from './print-sheets';

const copy = messages.admin.prints;
const detailsCopy = messages.admin.orderDetails;

// The documents of one order inside the sheet: the three cards, each with print and PDF download.
function DocumentsSheet({ id }: { id: string }) {
  const state = useAdminOrder(id);

  if (state.isLoading) {
    return (
      <div aria-busy="true" className={printStyles.state} role="status">
        <span className={printStyles.srOnly}>{copy.loading}</span>
        <Skeleton shape="block" size="lg" />
      </div>
    );
  }

  if (state.error || !state.order) {
    return (
      <EmptyState
        action={
          <Button onClick={state.reload} variant="outline">
            {copy.retry}
          </Button>
        }
        description={
          state.error?.kind === 'not_found'
            ? detailsCopy.notFoundDescription
            : copy.errorDescription
        }
        icon="x"
        title={state.error?.kind === 'not_found' ? detailsCopy.notFoundTitle : copy.errorTitle}
        variant="error"
      />
    );
  }

  return <PrintSheets isCompact order={state.order} />;
}

function Documents() {
  const orders = useAdminOrders();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { show } = useToast();
  const openId = searchParams.get(ORDER_PARAM);
  // The sheet closes at once; the URL catches up in the background.
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const isSheetOpen = openId !== null && openId !== dismissedId;

  if (openId === null && dismissedId !== null) setDismissedId(null);

  const { data, error, filters, isFiltered, isLoading, table } = orders;
  const rows = data?.items ?? [];

  function hrefWith(id: string | null): string {
    const params = new URLSearchParams(searchParams.toString());

    if (id) params.set(ORDER_PARAM, id);
    else params.delete(ORDER_PARAM);
    const query = params.toString();

    return query ? `${pathname}?${query}` : pathname;
  }

  // The row print button: reads the order, then opens every document it has today (the old «طباعة الكل»).
  async function printAll(order: AdminOrderListItem) {
    setBusyId(order.orderId);

    try {
      const details = await getAdminOrder(order.orderId);

      if (getPrintableDocuments(details).length === 0) {
        show(copy.noneReady, { closeLabel: messages.admin.toastClose, kind: 'info' });

        return;
      }

      const results = await openAllDocuments(details);
      const failed = results.find((result) => result.status === 'rejected');

      if (failed && failed.status === 'rejected') {
        show(printFailureMessage(failed.reason), {
          closeLabel: messages.admin.toastClose,
          kind: 'error',
        });
      }
    } catch (cause) {
      show(printFailureMessage(cause), { closeLabel: messages.admin.toastClose, kind: 'error' });
    } finally {
      setBusyId(null);
    }
  }

  const columns = useMemo(
    () =>
      buildDocumentColumns({
        busyId,
        onOpen: (order) => router.replace(hrefWith(order.orderId), { scroll: false }),
        onPrint: (order) => void printAll(order),
      }),
    // hrefWith and printAll read the current URL and toast: they are rebuilt with it, the columns follow the busy row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busyId, searchParams],
  );

  return (
    <section className={styles.page}>
      <OrdersSubNav current="prints" />
      <header className={listStyles.head}>
        <div>
          <h1 className={listStyles.title}>{copy.title}</h1>
          <p className={listStyles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      <div className={listStyles.panel}>
        <FilterBar filters={filters} onChange={table.setFilters} values={table.state.values} />
        <DataTable
          columns={columns}
          getRowKey={(order) => order.orderId}
          isError={error !== null}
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
      </div>
      <Modal
        closeLabel={copy.sheetClose}
        onOpenChange={(open) => {
          if (open) return;
          setDismissedId(openId);
          router.replace(hrefWith(null), { scroll: false });
        }}
        open={isSheetOpen}
        size="lg"
        title={copy.sheetTitle}
      >
        {isSheetOpen && openId ? <DocumentsSheet id={openId} /> : null}
      </Modal>
    </section>
  );
}

// /admin/orders/prints: every order with its documents. Anyone who may view orders may print their documents.
export function AdminPrintsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.ordersView}>
      <Documents />
    </RequirePermission>
  );
}
