import messages from '@/i18n/messages/ar.json';

import type { Order } from '../api/orders-api';
import styles from './order-details.module.css';
import { OrderItem } from './order-item';

// "الكتب": one row per order line with a cover thumbnail, the quantity and the line total the API sends.
export function OrderItemsPanel({ order }: { order: Order }) {
  return (
    <section aria-labelledby="order-items-heading" className={styles.panel}>
      <h2 id="order-items-heading">{messages.orders.items}</h2>
      <ul className={styles.items}>
        {order.items.map((item, index) => (
          <OrderItem item={item} key={`${item.title}-${index}`} />
        ))}
      </ul>
    </section>
  );
}
