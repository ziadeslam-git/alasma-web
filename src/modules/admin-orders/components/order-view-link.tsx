'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { Icon, type IconName } from '@/shared/ui/icon';

import type { AdminOrderStatus } from '../api/admin-orders-api';
import styles from './admin-orders.module.css';
import { orderModalHref, type OrderIntent } from '../lib/order-modal';

const copy = messages.admin.orders;

// The eye of a row: it opens the order as a floating sheet over the list (?order=ID, the filters stay), it never leaves the list.
export function OrderViewLink({ orderId }: { orderId: string }) {
  return <RowLink icon="eye" label={copy.viewOrder} orderId={orderId} />;
}

// The list has no allowedActions, so the row only leaves out an icon the API's state machine can never accept. What the
// sheet then offers still comes from allowedActions.
const CANCELLABLE: ReadonlySet<AdminOrderStatus> = new Set([
  'PendingPayment',
  'PaymentReview',
  'Confirmed',
]);
const FINISHED: ReadonlySet<AdminOrderStatus> = new Set(['Delivered', 'Cancelled']);

type RowActionProps = { orderId: string; status: AdminOrderStatus };

export function OrderStatusLink({ orderId, status }: RowActionProps) {
  const canChange = useCan(ADMIN_PERMISSIONS.ordersChangeStatus);

  if (!canChange || FINISHED.has(status)) return null;

  return <RowLink icon="settings" intent="status" label={copy.editOrder} orderId={orderId} />;
}

// Orders are never deleted (the API has no delete: the money and stock history must stay), they are cancelled. The sheet
// opens on the cancel question, which asks for the reason.
export function OrderCancelLink({ orderId, status }: RowActionProps) {
  const canCancel = useCan(ADMIN_PERMISSIONS.ordersCancel);

  if (!canCancel || !CANCELLABLE.has(status)) return null;

  return <RowLink icon="x" intent="cancel" label={copy.cancelOrder} orderId={orderId} />;
}

type RowLinkProps = { icon: IconName; intent?: OrderIntent; label: string; orderId: string };

function RowLink({ icon, intent, label, orderId }: RowLinkProps) {
  const params = useSearchParams();

  return (
    <Link
      aria-label={label}
      className={styles.iconButton}
      href={orderModalHref(params.toString(), orderId, intent)}
      scroll={false}
      title={label}
    >
      <Icon name={icon} size="sm" />
    </Link>
  );
}
