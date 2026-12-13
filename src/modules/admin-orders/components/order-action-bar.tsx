'use client';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { TRANSITION_ORDER, type OrderAction, type TransitionAction } from '../lib/order-actions';
import styles from './order-details.module.css';
import { OrderStatusSteps } from './order-status-steps';

const copy = messages.admin.orderDetails;

type OrderActionBarProps = {
  allowed: ReadonlySet<OrderAction>;
  canCancel: boolean;
  canChange: boolean;
  onCancel: () => void;
  onTransition: (action: TransitionAction) => void;
  order: AdminOrderDetails;
  roleLabel: string;
};

// design/AdmOrder.dc.html "حالة الطلب". The buttons are exactly the order's allowedActions (the API already filtered them
// by the caller's permissions), and a button the user may not press is hidden, never disabled. A user who may only look
// gets the design's view-only panel (AdmOrderLimited): the three buttons drawn disabled and the amber note.
export function OrderActionBar({
  allowed,
  canCancel,
  canChange,
  onCancel,
  onTransition,
  order,
  roleLabel,
}: OrderActionBarProps) {
  const isViewOnly = !canChange && !canCancel;
  const transitions = canChange ? TRANSITION_ORDER.filter((action) => allowed.has(action)) : [];
  const canShowCancel = canCancel && allowed.has('cancel');

  return (
    <section aria-labelledby="order-status-title" className={styles.panel}>
      <h2 className={styles.panelTitle} id="order-status-title">
        {copy.status.title}
      </h2>
      <OrderStatusSteps order={order} />
      <div className={styles.stack}>
        {isViewOnly ? (
          <>
            <button className={`${styles.btn} ${styles.dark} ${styles.dis}`} disabled type="button">
              <Icon name="check" size="sm" />
              {copy.confirmPayment}
            </button>
            <button
              className={`${styles.btn} ${styles.outline} ${styles.danger} ${styles.dis}`}
              disabled
              type="button"
            >
              {copy.status.cancel}
            </button>
          </>
        ) : (
          <>
            {transitions.map((action, index) => (
              <button
                className={`${styles.btn} ${index === 0 ? styles.dark : styles.outline}`}
                key={action}
                onClick={() => onTransition(action)}
                type="button"
              >
                {index === 0 ? <Icon name="check" size="sm" /> : null}
                {copy.status[action]}
              </button>
            ))}
            {canShowCancel ? (
              <button
                className={`${styles.btn} ${styles.outline} ${styles.danger}`}
                onClick={onCancel}
                type="button"
              >
                {copy.status.cancel}
              </button>
            ) : null}
          </>
        )}
      </div>
      {isViewOnly ? (
        <div className={`${styles.lockn} ${styles.lockNote}`}>
          <Icon name="lock" size="sm" />
          <span>{copy.locked.replace('{role}', roleLabel)}</span>
        </div>
      ) : null}
    </section>
  );
}
