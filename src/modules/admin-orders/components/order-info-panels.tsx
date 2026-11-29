import messages from '@/i18n/messages/ar.json';
import { formatMoney } from '@/shared/lib/format';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import styles from './order-details.module.css';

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

// design/AdmOrder.dc.html "إيصال الدفع". The receipt image is a private file that needs a signed link (the payments
// task), so the frame's striped box is drawn with its own caption when the order has a proof, and a plain line when not.
export function OrderReceipt({ order }: { order: AdminOrderDetails }) {
  const payment = order.payments.at(-1);

  if (!payment) return null;

  return (
    <section aria-labelledby="order-receipt-title" className={PANEL}>
      <h2 className={styles.panelTitle} id="order-receipt-title">
        {copy.receipt.title}
      </h2>
      <div className={styles.receipt}>
        {payment.hasProof ? copy.receipt.placeholder : copy.receipt.noProof}
      </div>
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

const EMPTY_META = '\u00A0';

// design/AdmOrder.dc.html "ملاحظات داخلية". The note itself is shown; writing one is the notes task, so the field and
// the button are drawn disabled.
export function OrderNotes({ order }: { order: AdminOrderDetails }) {
  return (
    <section aria-labelledby="order-notes-title" className={PANEL}>
      <h2 className={styles.panelTitle} id="order-notes-title">
        {copy.notes.title}
      </h2>
      {order.adminNotes ? (
        <div className={styles.tl}>
          <div>
            <i />
            <span>
              {order.adminNotes}
              {/* The frame draws the author and the time here; the API sends the text only, so the line is empty. */}
              <small aria-hidden="true">{EMPTY_META}</small>
            </span>
          </div>
        </div>
      ) : null}
      <textarea
        aria-label={copy.notes.title}
        className={`${styles.field} ${styles.note}`}
        disabled
        placeholder={copy.notes.placeholder}
        title={copy.soon}
      />
      <div className={styles.note}>
        <button
          className={`${styles.btn} ${styles.soft} ${styles.dis}`}
          disabled
          title={copy.soon}
          type="button"
        >
          {copy.notes.add}
        </button>
      </div>
    </section>
  );
}
