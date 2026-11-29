'use client';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { TRANSITION_ORDER, type OrderAction, type TransitionAction } from '../lib/order-actions';
import styles from './order-details.module.css';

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

const statusLabels: Record<string, string> = messages.admin.status.order;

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
      <div className={styles.fg}>
        <label className={styles.lbl}>
          {copy.status.field}
          {/* The API has transitions, not a free status: the select only shows where the order is now. */}
          <select className={styles.sel} disabled value={order.status}>
            <option value={order.status}>{statusLabels[order.status] ?? order.status}</option>
          </select>
        </label>
      </div>
      <div className={styles.stack}>
        {isViewOnly ? (
          <>
            <button className={`${styles.btn} ${styles.dark} ${styles.dis}`} disabled type="button">
              <Icon name="check" size="sm" />
              {copy.confirmPayment}
            </button>
            <button
              className={`${styles.btn} ${styles.outline} ${styles.dis}`}
              disabled
              type="button"
            >
              {copy.status.change}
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
            {/* The frame's free status change has no API (only the transitions above): drawn, disabled. */}
            <button
              className={`${styles.btn} ${styles.outline} ${styles.inert}`}
              disabled
              title={copy.soon}
              type="button"
            >
              {copy.status.change}
            </button>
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
