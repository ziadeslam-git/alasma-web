'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';
import { Button } from '@/shared/ui/button';

import type { AdminOrderListItem } from '../api/admin-orders-api';
import { useAdminOrder } from '../hooks/use-admin-order';
import { usePrintableOrders } from '../hooks/use-printable-orders';
import { printFailureMessage } from '../lib/print-actions';
import listStyles from './admin-orders.module.css';
import printStyles from './admin-prints.module.css';
import styles from './order-details.module.css';
import { OrdersSubNav } from './orders-sub-nav';
import { openAllDocuments, PrintSheets } from './print-sheets';

const copy = messages.admin.prints;
const detailsCopy = messages.admin.orderDetails;

function optionLabel(item: { orderNumber: string; recipientName: string }): string {
  return copy.pickerOption
    .replace('{number}', item.orderNumber)
    .replace('{name}', item.recipientName);
}

type PrintsOrderProps = { id: string; options: AdminOrderListItem[] };

// One order's sheets, with the picker and "print all" in the head (design/AdmPrints.dc.html .ph3).
function PrintsOrder({ id, options }: PrintsOrderProps) {
  const state = useAdminOrder(id);
  const router = useRouter();
  const pathname = usePathname();
  const { show } = useToast();
  const [isOpening, setOpening] = useState(false);
  const { order } = state;
  const hasOwn = options.some((item) => item.orderId === id);
  const choices = [
    ...(order && !hasOwn
      ? [
          {
            orderId: id,
            orderNumber: order.orderNumber,
            recipientName: order.address.recipientName,
          },
        ]
      : []),
    ...options,
  ];

  async function printAll() {
    if (!order) return;
    setOpening(true);

    const results = await openAllDocuments(order);
    const failed = results.find((result) => result.status === 'rejected');

    if (failed && failed.status === 'rejected') {
      show(printFailureMessage(failed.reason), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
    }
    setOpening(false);
  }

  return (
    <>
      <header className={listStyles.head}>
        <div>
          <h1 className={listStyles.title}>{copy.title}</h1>
          <p className={listStyles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={printStyles.picker}>
          {choices.length > 1 ? (
            <select
              aria-label={copy.pickerLabel}
              className={printStyles.select}
              onChange={(event) => router.replace(`${pathname}?order=${event.target.value}`)}
              value={id}
            >
              {choices.map((item) => (
                <option key={item.orderId} value={item.orderId}>
                  {optionLabel(item)}
                </option>
              ))}
            </select>
          ) : null}
          <button
            className={`${styles.btn} ${styles.dark} ${styles.pill}`}
            disabled={!order || isOpening}
            onClick={() => void printAll()}
            type="button"
          >
            <Icon name="list" size="sm" />
            {isOpening ? copy.opening : copy.printAll}
          </button>
        </div>
      </header>
      {state.isLoading ? (
        <div aria-busy="true" className={printStyles.state} role="status">
          <span className={printStyles.srOnly}>{copy.loading}</span>
          <Skeleton shape="block" size="lg" />
        </div>
      ) : state.error || !order ? (
        <div className={printStyles.state}>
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
        </div>
      ) : (
        <PrintSheets order={order} />
      )}
    </>
  );
}

function Prints() {
  const params = useSearchParams();
  const list = usePrintableOrders();
  const requested = params.get('order');
  const id = requested ?? list.orders?.[0]?.orderId ?? null;

  if (!requested && list.isLoading) {
    return (
      <section aria-busy="true" className={styles.page}>
        <OrdersSubNav current="prints" />
        <div aria-busy="true" className={printStyles.state} role="status">
          <span className={printStyles.srOnly}>{copy.loading}</span>
          <Skeleton shape="block" size="lg" />
        </div>
      </section>
    );
  }

  if (!requested && (list.orders === null || list.orders.length === 0)) {
    const isError = list.orders === null;

    return (
      <section className={styles.page}>
        <OrdersSubNav current="prints" />
        <div className={printStyles.state}>
          <EmptyState
            action={
              isError ? (
                <Button onClick={list.reload} variant="outline">
                  {copy.retry}
                </Button>
              ) : undefined
            }
            description={isError ? copy.errorDescription : copy.emptyDescription}
            icon={isError ? 'x' : 'list'}
            title={isError ? copy.errorTitle : copy.emptyTitle}
            variant={isError ? 'error' : 'empty'}
          />
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <OrdersSubNav current="prints" />
      {id ? <PrintsOrder id={id} key={id} options={list.orders ?? []} /> : null}
    </section>
  );
}

// /admin/orders/prints. Anyone who may view orders may print their documents.
export function AdminPrintsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.ordersView}>
      <Prints />
    </RequirePermission>
  );
}
