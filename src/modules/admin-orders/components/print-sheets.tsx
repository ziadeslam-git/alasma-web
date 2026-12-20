'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import {
  downloadOrderDocument,
  openOrderDocument,
  printFailureMessage,
} from '../lib/print-actions';
import { getPrintableDocuments, type PrintableDocument } from '../lib/printable-documents';
import printStyles from './admin-prints.module.css';
import styles from './order-details.module.css';

const copy = messages.admin.prints;
const methodLabels: Record<string, string> = messages.admin.orders.paymentMethods;
const CASH_ON_DELIVERY = 'CashOnDelivery';

type Props = { isCompact?: boolean; order: AdminOrderDetails };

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

type PrintButtonProps = {
  busy: boolean;
  busyDownload: boolean;
  disabled: boolean;
  onDownload: () => void;
  onPrint: () => void;
};

// «طباعة» opens the browser's print dialog; «تنزيل PDF» saves the API's PDF file.
function PrintButton({ busy, busyDownload, disabled, onDownload, onPrint }: PrintButtonProps) {
  return (
    <div className={printStyles.cardActions}>
      <button
        className={`${styles.btn} ${styles.soft} ${styles.pill}`}
        disabled={disabled}
        onClick={onPrint}
        type="button"
      >
        <Icon name="list" size="sm" />
        {busy ? copy.opening : copy.print}
      </button>
      <button
        className={`${styles.btn} ${styles.soft} ${styles.pill}`}
        disabled={disabled}
        onClick={onDownload}
        type="button"
      >
        <Icon name="down" size="sm" />
        {busyDownload ? copy.downloading : copy.downloadPdf}
      </button>
    </div>
  );
}

// design/AdmPrints.dc.html: the three sheets of one order (invoice, payment receipt, shipping label), filled from the
// order. Each sheet opens the API's own printable page (A4, RTL, QR) in a new tab; "print all" opens the three at once.
export function PrintSheets({ isCompact = false, order }: Props) {
  const { show } = useToast();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const documents = getPrintableDocuments(order);
  const receipt = documents.find((entry) => entry.kind === 'receipt');
  const approved = order.payments.find((payment) => payment.id === receipt?.paymentId);
  const number = `#${order.orderNumber}`;
  const { pricing, shipment } = order;
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);

  async function open(entry: PrintableDocument, key: string, isDownload = false) {
    setBusyKey(isDownload ? `${key}:pdf` : key);

    try {
      if (isDownload) await downloadOrderDocument(entry, order.id, order.orderNumber);
      else await openOrderDocument(entry, order.id);
    } catch (cause) {
      show(printFailureMessage(cause), { closeLabel: messages.admin.toastClose, kind: 'error' });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className={`${printStyles.sheets} ${isCompact ? printStyles.sheetsCompact : ''}`}>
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
          busyDownload={busyKey === 'invoice:pdf'}
          disabled={busyKey !== null}
          onDownload={() => void open({ kind: 'invoice' }, 'invoice', true)}
          onPrint={() => void open({ kind: 'invoice' }, 'invoice')}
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
          busyDownload={busyKey === 'receipt:pdf'}
          disabled={busyKey !== null || !receipt}
          onDownload={() => receipt && void open(receipt, 'receipt', true)}
          onPrint={() => receipt && void open(receipt, 'receipt')}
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
          busyDownload={busyKey === 'label:pdf'}
          disabled={busyKey !== null}
          onDownload={() => void open({ kind: 'shippingLabel' }, 'label', true)}
          onPrint={() => void open({ kind: 'shippingLabel' }, 'label')}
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
