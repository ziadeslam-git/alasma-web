'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatDateTime, formatMoney, formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { OverlayDialog } from '@/shared/ui/overlay/overlay-dialog';

import { useCan } from '../hooks/use-can';
import {
  getUnreadCount,
  listNotifications,
  markNotificationsRead,
  type AdminNotification,
} from './notifications-api';
import styles from './admin-notifications.module.css';

const copy = messages.admin.notifications;
const TITLE_ID = 'admin-notifications-title';
const POLL_MS = 60_000;
const LIST_LIMIT = 20;
const EXIT_MS = 300;
// The orders list opens the order sheet from this query parameter.
const ORDER_QUERY = 'order';

type Load = { items: AdminNotification[] | null; isFailed: boolean };

// The bell of the top bar (Orders.View). The badge polls the cheap unread count every minute while the tab is
// visible; opening the sheet lists the newest orders and marks them read for this admin only.
export function AdminNotifications({ buttonClassName }: { buttonClassName: string | undefined }) {
  const canView = useCan(ADMIN_PERMISSIONS.ordersView);
  const [unread, setUnread] = useState(0);
  const [isOpen, setOpen] = useState(false);
  const [load, setLoad] = useState<Load>({ isFailed: false, items: null });
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!canView) return undefined;

    let isActive = true;
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;

      getUnreadCount()
        .then((count) => isActive && setUnread(count))
        // A failed poll keeps the last number instead of showing a wrong zero.
        .catch(() => undefined);
    };

    refresh();
    const timer = setInterval(refresh, POLL_MS);

    return () => {
      isActive = false;
      clearInterval(timer);
    };
  }, [canView]);

  function open() {
    setOpen(true);
    setLoad({ isFailed: false, items: null });
    listNotifications(LIST_LIMIT)
      .then((items) => {
        setLoad({ isFailed: false, items });

        return markNotificationsRead();
      })
      .then(() => setUnread(0))
      .catch(() =>
        setLoad((current) => ({ isFailed: current.items === null, items: current.items })),
      );
  }

  if (!canView) return null;

  const label = unread > 0 ? `${copy.button} (${formatNumber(unread)})` : copy.button;

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={label}
        className={buttonClassName}
        onClick={open}
        type="button"
      >
        <Icon name="bell" />
        {unread > 0 ? (
          <span aria-hidden="true" className={styles.badge}>
            {unread > 9 ? '9+' : formatNumber(unread)}
          </span>
        ) : null}
      </button>
      <OverlayDialog
        className={styles.dialog ?? ''}
        closeOnBackdrop
        closeOnEscape
        exitDuration={EXIT_MS}
        labelledBy={TITLE_ID}
        onOpenChange={setOpen}
        open={isOpen}
        role="dialog"
      >
        <div className={styles.panel}>
          <header className={styles.head}>
            <h2 className={styles.title} id={TITLE_ID}>
              {copy.title}
            </h2>
            <button aria-label={copy.close} className={styles.close} onClick={close} type="button">
              <Icon name="x" size="sm" />
            </button>
          </header>
          {load.items === null && !load.isFailed ? (
            <p className={styles.state} role="status">
              {copy.loading}
            </p>
          ) : null}
          {load.isFailed ? <p className={styles.state}>{copy.failed}</p> : null}
          {load.items?.length === 0 ? <p className={styles.state}>{copy.empty}</p> : null}
          {load.items && load.items.length > 0 ? (
            <ul className={styles.list}>
              {load.items.map((item) => (
                <li key={item.orderId}>
                  <Link
                    className={`${styles.item} ${item.isUnread ? styles.unread : ''}`}
                    href={`${routes.admin}/orders?${ORDER_QUERY}=${item.orderId}`}
                    onClick={close}
                  >
                    <span className={styles.itemTitle}>
                      {copy.newOrder.replace('{number}', item.orderNumber)}
                    </span>
                    <span className={styles.itemMeta}>
                      {item.recipientName} · {formatMoney(item.total)}
                    </span>
                    <time className={styles.itemTime} dateTime={item.createdAt}>
                      {formatDateTime(item.createdAt)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </OverlayDialog>
    </>
  );
}
