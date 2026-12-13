import messages from '@/i18n/messages/ar.json';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { toStatusSteps } from '../lib/status-steps';
import styles from './order-status-steps.module.css';

const copy = messages.admin.orderDetails.status;
const statusLabels: Record<string, string> = messages.admin.status.order;

// Ziad's decision (replaces the frame's status select): the order's way as one line with a point per status. The line
// fills up to where the order is, and moves on with an animation when the status changes.
export function OrderStatusSteps({ order }: { order: AdminOrderDetails }) {
  const { steps, current } = toStatusSteps(order.status, order.paymentMethod);

  if (current < 0) {
    return <p className={styles.cancelled}>{statusLabels[order.status] ?? order.status}</p>;
  }

  return (
    <ol aria-label={copy.field} className={styles.steps}>
      {steps.map((step, index) => (
        <li
          aria-current={index === current ? 'step' : undefined}
          className={styles.step}
          data-state={index < current ? 'done' : index === current ? 'current' : 'next'}
          key={step}
        >
          <span aria-hidden="true" className={styles.dot} />
          {index < steps.length - 1 ? <span aria-hidden="true" className={styles.line} /> : null}
          <span className={styles.label}>{statusLabels[step] ?? step}</span>
        </li>
      ))}
    </ol>
  );
}
