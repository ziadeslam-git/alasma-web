'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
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
