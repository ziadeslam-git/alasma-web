'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { openOrderDocument, printFailureMessage } from '../lib/print-actions';
import { getPrintableDocuments, type PrintableDocument } from '../lib/printable-documents';
import printStyles from './admin-prints.module.css';
import styles from './order-details.module.css';

const copy = messages.admin.prints;
const methodLabels: Record<string, string> = messages.admin.orders.paymentMethods;
const CASH_ON_DELIVERY = 'CashOnDelivery';

type Props = { order: AdminOrderDetails };

function place(order: AdminOrderDetails): string {
  const { address } = order;

  return [address.addressLine, address.city, address.governorateName]
    .filter(Boolean)
    .join(messages.admin.orderDetails.customer.separator);
}

function Header({ number, title }: { number: string; title: string }) {
  return (
    <div className={printStyles.hd}>
      <div>
        <h4>{title}</h4>
        <span dir="ltr">{number}</span>
      </div>
    </div>
  );
}

function PrintButton({
  busy,
  disabled,
  onClick,
}: {
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`${styles.btn} ${styles.soft} ${styles.pill}`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <Icon name="list" size="sm" />
      {busy ? copy.opening : copy.print}
    </button>
  );
}

// design/AdmPrints.dc.html: the three sheets of one order (invoice, payment receipt, shipping label), filled from the
// order. Each sheet opens the API's own printable page (A4, RTL, QR) in a new tab; "print all" opens the three at once.
export function PrintSheets({ order }: Props) {
  const { show } = useToast();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const documents = getPrintableDocuments(order);
  const receipt = documents.find((entry) => entry.kind === 'receipt');
  const approved = order.payments.find((payment) => payment.id === receipt?.paymentId);
  const number = `#${order.orderNumber}`;
  const { pricing, shipment } = order;
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);

  async function open(entry: PrintableDocument, key: string) {
    setBusyKey(key);

    try {
      await openOrderDocument(entry, order.id);
    } catch (cause) {
      show(printFailureMessage(cause), { closeLabel: messages.admin.toastClose, kind: 'error' });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className={printStyles.sheets}>
      <div className={printStyles.print}>
        <Header number={number} title={copy.invoice.title} />
        <div>
          {copy.invoice.customer.replace('{name}', order.address.recipientName)}
          <br />
          {place(order)}
        </div>
        <table>
          <thead>
            <tr>
              <th>{copy.invoice.book}</th>
              <th>{copy.invoice.quantity}</th>
              <th>{copy.invoice.price}</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={`${item.title}-${index}`}>
                <td>{item.title}</td>
                <td>{formatNumber(item.quantity)}</td>
                <td>{formatNumber(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={printStyles.total}>
          <div>{copy.invoice.shipping.replace('{amount}', formatMoney(pricing.shippingFee))}</div>
          <b className={printStyles.totalStrong}>
            {copy.invoice.total.replace('{amount}', formatMoney(pricing.total))}
          </b>
        </div>
        <PrintButton
          busy={busyKey === 'invoice'}
          disabled={busyKey !== null}
          onClick={() => void open({ kind: 'invoice' }, 'invoice')}
        />
      </div>
      <div className={printStyles.print}>
        <Header number={number} title={copy.receipt.title} />
        {approved && receipt ? (
          <>
            <div className={printStyles.rowc}>
              <span>{copy.receipt.method}</span>
              <b>{methodLabels[approved.method] ?? approved.method}</b>
            </div>
            <div className={printStyles.rowc}>
              <span>{copy.receipt.amount}</span>
              <b>{formatMoney(approved.amount)}</b>
            </div>
            <div className={printStyles.rowc}>
              <span>{copy.receipt.confirmedAt}</span>
              <b>{approved.reviewedAt ? formatDate(approved.reviewedAt) : copy.noValue}</b>
            </div>
            <div className={printStyles.rowc}>
              <span>{copy.receipt.confirmedBy}</span>
              <b>{approved.reviewedBy === null ? copy.noValue : copy.receipt.confirmedByValue}</b>
            </div>
          </>
        ) : (
          <p className={printStyles.none}>{copy.receipt.none}</p>
        )}
        <PrintButton
          busy={busyKey === 'receipt'}
          disabled={busyKey !== null || !receipt}
          onClick={() => receipt && void open(receipt, 'receipt')}
        />
      </div>
      <div className={printStyles.print}>
        <div className={printStyles.hd}>
          <div>
            <h4>{copy.label.title}</h4>
            <span dir="ltr">{shipment?.trackingNumber || copy.noValue}</span>
          </div>
        </div>
        <div>
          <b>{copy.label.to}</b> {order.address.recipientName} ·{' '}
          <span dir="ltr">{order.address.phone}</span>
          <br />
          {place(order)}
        </div>
        <div className={printStyles.rowc}>
          <span>{copy.label.carrier}</span>
          <b>{shipment?.carrierName || copy.noValue}</b>
        </div>
        <div className={printStyles.rowc}>
          <span>{copy.label.payment}</span>
          <b>
            {order.paymentMethod === CASH_ON_DELIVERY
              ? copy.label.cashOnDelivery
              : copy.label.prepaid}
          </b>
        </div>
        <div className={printStyles.rowc}>
          <span>{copy.label.pieces}</span>
          <b>{formatNumber(pieces)}</b>
        </div>
        <PrintButton
          busy={busyKey === 'label'}
          disabled={busyKey !== null}
          onClick={() => void open({ kind: 'shippingLabel' }, 'label')}
        />
      </div>
    </div>
  );
}

// "Print all": every page is asked for in the same click, so the browser lets each tab open.
// One print dialog after the other: each sheet is its own page from the API.
export async function openAllDocuments(
  order: AdminOrderDetails,
): Promise<PromiseSettledResult<void>[]> {
  const results: PromiseSettledResult<void>[] = [];

  for (const entry of getPrintableDocuments(order)) {
    results.push(...(await Promise.allSettled([openOrderDocument(entry, order.id)])));
  }

  return results;
}
