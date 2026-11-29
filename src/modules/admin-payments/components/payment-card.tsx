'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import type { AdminPayment } from '../api/admin-payments-api';
import { hoursLeft } from '../lib/payment-time';
import styles from './admin-payments.module.css';

const copy = messages.admin.payments;
const methodLabels: Record<string, string> = copy.paymentMethods;

type PaymentCardProps = {
  // Approve and reject exist only for the owner (Payments.Review). The default admin sees the card and the receipt.
  canReview: boolean;
  isOpeningReceipt: boolean;
  now: number;
  onApprove: () => void;
  onOpenReceipt: () => void;
  onReject: () => void;
  payment: AdminPayment;
};

function remainingText(expiresAt: string | null, now: number): string | null {
  const hours = hoursLeft(expiresAt, now);

  if (hours === null) return null;

  return hours > 0 ? copy.hoursLeft.replace('{hours}', String(hours)) : copy.expired;
}

// design/AdmPayments.dc.html: one .pan per transfer waiting for review. The reference, the sender phone and the submit
// date have no place in the frame: they are small hint lines, drawn only when the API has the value.
export function PaymentCard({
  canReview,
  isOpeningReceipt,
  now,
  onApprove,
  onOpenReceipt,
  onReject,
  payment,
}: PaymentCardProps) {
  const remaining = remainingText(payment.orderExpiresAt, now);

  return (
    <li className={styles.card} data-payment-id={payment.paymentId}>
      <button
        aria-label={copy.receiptFor.replace('{number}', payment.orderNumber)}
        className={styles.receipt}
        disabled={isOpeningReceipt}
        onClick={onOpenReceipt}
        title={copy.viewReceipt}
        type="button"
      >
        {copy.receipt}
      </button>
      <div className={styles.row}>
        <b className={styles.number} dir="ltr">
          #{payment.orderNumber}
        </b>
        <b>{formatMoney(payment.amount)}</b>
      </div>
      <div className={styles.row}>
        <span>{payment.customerName}</span>
        <span>{methodLabels[payment.method] ?? payment.method}</span>
      </div>
      {remaining ? <small className={styles.hint}>{remaining}</small> : null}
      {payment.transactionReference ? (
        <small className={styles.hint}>
          {copy.reference.replace('{value}', payment.transactionReference)}
        </small>
      ) : null}
      {payment.senderPhone ? (
        <small className={styles.hint}>{copy.sender.replace('{value}', payment.senderPhone)}</small>
      ) : null}
      {payment.submittedAt ? (
        <small className={styles.hint}>
          {copy.submittedAt.replace('{date}', formatDate(payment.submittedAt))}
        </small>
      ) : null}
      {canReview ? (
        <div className={styles.actions}>
          <button
            aria-label={copy.approveFor.replace('{number}', payment.orderNumber)}
            className={`${styles.btn} ${styles.dark}`}
            onClick={onApprove}
            type="button"
          >
            <Icon name="check" size="sm" />
            {copy.approve}
          </button>
          <button
            aria-label={copy.rejectFor.replace('{number}', payment.orderNumber)}
            className={`${styles.btn} ${styles.outline}`}
            onClick={onReject}
            type="button"
          >
            {copy.reject}
          </button>
        </div>
      ) : null}
    </li>
  );
}
