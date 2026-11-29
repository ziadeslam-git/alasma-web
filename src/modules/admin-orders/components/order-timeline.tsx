import messages from '@/i18n/messages/ar.json';
import { formatDateTime } from '@/shared/lib/format';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import styles from './order-details.module.css';

const copy = messages.admin.orderDetails;
const labels: Record<string, string> = copy.log;

// design/AdmOrder.dc.html "السجل": one dot per step of the API's timeline, oldest first.
export function OrderTimeline({ order }: { order: AdminOrderDetails }) {
  return (
    <section aria-labelledby="order-log-title" className={`${styles.panel} ${styles.panelNext}`}>
      <h2 className={styles.panelTitle} id="order-log-title">
        {copy.log.title}
      </h2>
      <div className={styles.tl}>
        {order.timeline.map((step) => (
          <div key={`${step.status}-${step.at}`}>
            <i />
            <span>
              <b>{labels[step.status] ?? step.status}</b>
              <small>{formatDateTime(step.at)}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
