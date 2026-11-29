import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';

import type { AdminOrderDetails, AdminOrderItem } from '../api/admin-order-details-api';
import styles from './order-details.module.css';

const copy = messages.admin.orderDetails;

const EMPTY_DETAIL = ' ';

type OrderItemsProps = { order: AdminOrderDetails };

// design/AdmOrder.dc.html "الكتب": the lines, then the totals. Every number is the API's own (no sum is computed here).
function BookCell({ index, item }: { index: number; item: AdminOrderItem }) {
  const coverClass = index % 2 === 1 ? `${styles.cv} ${styles.coverAlt}` : styles.cv;
  const detail =
    item.type === 'Bundle'
      ? copy.items.bundle
      : item.isbn
        ? copy.items.isbn.replace('{isbn}', item.isbn)
        : '';

  return (
    <div className={styles.cellb}>
      <span aria-hidden="true" className={styles.th4}>
        <span className={coverClass}>
          <i />
          <b>{item.title}</b>
        </span>
      </span>
      <div>
        <b>{item.title}</b>
        {/* The frame shows the author here; the API has none, so the line keeps its height and stays empty. */}
        <small>{detail || EMPTY_DETAIL}</small>
      </div>
    </div>
  );
}

export function OrderItems({ order }: OrderItemsProps) {
  const { address, items, pricing } = order;
  const hasCoupon = pricing.couponDiscount > 0;

  return (
    <section aria-labelledby="order-items-title" className={styles.panel}>
      <h2 className={styles.panelTitle} id="order-items-title">
        {copy.items.title}
      </h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{copy.items.book}</th>
            <th scope="col">{copy.items.quantity}</th>
            <th scope="col">{copy.items.price}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <ItemRows
              index={index}
              item={item}
              key={`${item.bookId ?? 'b'}-${item.bundleId ?? 'x'}-${index}`}
            />
          ))}
        </tbody>
      </table>
      <div className={`${styles.rowc} ${styles.rowcFirst}`}>
        <span>{copy.totals.subtotal}</span>
        <b>{formatMoney(pricing.subtotal)}</b>
      </div>
      {hasCoupon ? (
        <div className={styles.rowc}>
          <span>
            {pricing.couponCode
              ? copy.totals.coupon.replace('{code}', pricing.couponCode)
              : copy.totals.couponPlain}
          </span>
          <b className={styles.discount}>− {formatMoney(pricing.couponDiscount)}</b>
        </div>
      ) : null}
      <div className={styles.rowc}>
        <span>{copy.totals.shipping.replace('{zone}', address.governorateName)}</span>
        <b>{formatMoney(pricing.shippingFee)}</b>
      </div>
      <div className={styles.rowc}>
        <span>
          <b className={styles.rowcStrong}>{copy.totals.total}</b>
        </span>
        <b className={styles.grand}>{formatMoney(pricing.total)}</b>
      </div>
    </section>
  );
}

function ItemRows({ index, item }: { index: number; item: AdminOrderItem }) {
  return (
    <>
      <tr>
        <td data-label={copy.items.book}>
          <BookCell index={index} item={item} />
        </td>
        <td data-label={copy.items.quantity}>{formatNumber(item.quantity)}</td>
        <td data-label={copy.items.price}>{formatMoney(item.lineTotal)}</td>
      </tr>
      {item.components.map((part) => (
        <tr className={styles.partRow} key={part.bookId}>
          <td data-label="">{part.title}</td>
          <td data-label={copy.items.quantity}>{formatNumber(part.quantity)}</td>
          <td data-label="" />
        </tr>
      ))}
    </>
  );
}
