'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { Icon } from '@/shared/ui/icon';

import styles from './admin-orders.module.css';
import { orderModalHref } from '../lib/order-modal';

// The eye of a row: it opens the order as a floating sheet over the list (?order=ID, the filters stay), it never leaves the list.
export function OrderViewLink({ orderId }: { orderId: string }) {
  const params = useSearchParams();

  return (
    <Link
      aria-label={messages.admin.orders.viewOrder}
      className={styles.iconButton}
      href={orderModalHref(params.toString(), orderId)}
      scroll={false}
    >
      <Icon name="eye" size="sm" />
    </Link>
  );
}

// Orders are never deleted (the API has no delete: the money and stock history must stay), they are cancelled. The row
// shows «إلغاء الطلب» to an admin who may cancel; it opens the same sheet, where the cancel action asks for the reason.
export function OrderCancelLink({ orderId }: { orderId: string }) {
  const params = useSearchParams();
  const canCancel = useCan(ADMIN_PERMISSIONS.ordersCancel);

  if (!canCancel) return null;

  return (
    <Link
      aria-label={messages.admin.orders.cancelOrder}
      className={styles.iconButton}
      href={orderModalHref(params.toString(), orderId)}
      scroll={false}
    >
      <Icon name="x" size="sm" />
    </Link>
  );
}
