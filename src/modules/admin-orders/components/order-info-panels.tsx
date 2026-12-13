import messages from '@/i18n/messages/ar.json';
import { formatMoney } from '@/shared/lib/format';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import styles from './order-details.module.css';
import { OrderProof } from './order-proof';

const copy = messages.admin.orderDetails;
const methodLabels: Record<string, string> = messages.admin.orders.paymentMethods;

const PANEL = `${styles.panel} ${styles.panelNext}`;

// design/AdmOrder.dc.html "العميل والعنوان". The API sends the recipient snapshot only (no customer email).
export function OrderCustomer({ order }: { order: AdminOrderDetails }) {
  const { address } = order;
  const place = [address.addressLine, address.city, address.governorateName]
    .filter(Boolean)
    .join(copy.customer.separator);

  return (
    <section aria-labelledby="order-customer-title" className={PANEL}>
      <h2 className={styles.panelTitle} id="order-customer-title">
        {copy.customer.title}
      </h2>
      <div className={styles.fg}>
        <div>
          <small className={styles.hint}>{copy.customer.customer}</small>
          <br />
          <b>{address.recipientName}</b>
          <br />
          <span dir="ltr">{address.phone}</span>
        </div>
        <div>
          <small className={styles.hint}>{copy.customer.address}</small>
          <br />
          {place}
          {address.landmark ? (
            <small className={`${styles.hint} ${styles.customerValue}`}>
              {copy.customer.landmark.replace('{landmark}', address.landmark)}
            </small>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// design/AdmOrder.dc.html "إيصال الدفع". The box shows the proof itself when a payment has one, else a plain line.
export function OrderReceipt({ order }: { order: AdminOrderDetails }) {
  const payment = order.payments.findLast((item) => item.hasProof) ?? order.payments.at(-1);

  if (!payment) return null;

  return (
    <section aria-labelledby="order-receipt-title" className={PANEL}>
      <h2 className={styles.panelTitle} id="order-receipt-title">
        {copy.receipt.title}
      </h2>
      {payment.hasProof ? (
        <OrderProof key={payment.id} orderNumber={order.orderNumber} paymentId={payment.id} />
      ) : (
        <div className={styles.receipt}>
          {payment.method === 'CashOnDelivery' ? copy.receipt.cash : copy.receipt.noProof}
        </div>
      )}
      <div className={styles.rowc}>
        <span>{copy.receipt.method}</span>
        <b>{methodLabels[payment.method] ?? payment.method}</b>
      </div>
      <div className={styles.rowc}>
        <span>{copy.receipt.amount}</span>
        <b>{formatMoney(payment.amount)}</b>
      </div>
    </section>
  );
}
