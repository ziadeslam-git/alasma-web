'use client';

import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import {
  openProtectedDocument,
  ProtectedDocumentPopupBlockedError,
} from '@/shared/lib/open-protected-document';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import {
  getAdminOrderInvoiceHtml,
  getAdminOrderShippingLabelHtml,
  getAdminPaymentReceiptHtml,
} from '../api/admin-order-documents-api';
import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { getPrintableDocuments, type PrintableDocument } from '../lib/printable-documents';
import styles from './order-details.module.css';
import menuStyles from './print-menu.module.css';

const copy = messages.admin.orderDetails;
const NOT_FOUND_STATUS = 404;
// The 404 codes that name a missing order or payment. A 404 with no such code is the closed Orders.InvoicePrint flag.
const MISSING_CODES: readonly string[] = ['order_not_found', 'payment_not_found'];

type PrintMenuProps = {
  // False when the Orders.InvoicePrint flag is present but switched off (the owner sees it faded).
  isEnabled: boolean;
  order: AdminOrderDetails;
};

function loaderOf(entry: PrintableDocument, orderId: string): () => Promise<string> {
  if (entry.kind === 'invoice') return () => getAdminOrderInvoiceHtml(orderId);
  if (entry.kind === 'shippingLabel') return () => getAdminOrderShippingLabelHtml(orderId);

  return () => getAdminPaymentReceiptHtml(entry.paymentId);
}

function labelOf(entry: PrintableDocument, receiptCount: number): string {
  if (entry.kind === 'invoice') return copy.printMenu.invoice;
  if (entry.kind === 'shippingLabel') return copy.printMenu.shippingLabel;
  if (receiptCount < 2) return copy.printMenu.receipt;

  return copy.printMenu.receiptNumbered.replace('{number}', String(entry.position));
}

function keyOf(entry: PrintableDocument): string {
  return entry.kind === 'receipt' ? `receipt-${entry.paymentId}` : entry.kind;
}

function failureMessage(cause: unknown): string {
  if (cause instanceof ProtectedDocumentPopupBlockedError)
    return messages.orders.receiptPopupBlocked;
  if (!(cause instanceof ApiError)) return copy.printMenu.failed;
  if (cause.status === NOT_FOUND_STATUS && !MISSING_CODES.includes(cause.code ?? '')) {
    return copy.printMenu.unavailable;
  }

  return getAdminErrorMessage(mapApiError(cause).messageKey);
}

// design/AdmOrder.dc.html head "طباعة" (soft pill with the list icon). The frame links to a page of three sample prints;
// the API has no list of prints, only one HTML page per document, so the button opens a small menu and each choice opens
// that page in a new tab (opened inside the click, with no opener). Nothing is stored or logged. The menu is absent
// while the order is not Confirmed through Delivered.
export function PrintMenu({ isEnabled, order }: PrintMenuProps) {
  const documents = getPrintableDocuments(order);
  const [isOpen, setOpen] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { show } = useToast();
  const receiptCount = documents.filter((entry) => entry.kind === 'receipt').length;

  useEffect(() => {
    if (!isOpen) return undefined;

    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (documents.length === 0) return null;

  async function open(entry: PrintableDocument) {
    setBusyKey(keyOf(entry));

    try {
      await openProtectedDocument(loaderOf(entry, order.id));
      setOpen(false);
    } catch (cause) {
      show(failureMessage(cause), { closeLabel: messages.admin.toastClose, kind: 'error' });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className={menuStyles.wrap} ref={wrapRef}>
      <button
        aria-expanded={isEnabled ? isOpen : undefined}
        aria-haspopup="menu"
        className={`${styles.btn} ${styles.soft} ${styles.pill} ${isEnabled ? '' : styles.dis}`}
        disabled={!isEnabled}
        onClick={() => setOpen((value) => !value)}
        title={isEnabled ? undefined : copy.soon}
        type="button"
      >
        <Icon name="list" size="sm" />
        {copy.print}
      </button>
      {isOpen ? (
        <div aria-label={copy.printMenu.label} className={menuStyles.menu} role="menu">
          {documents.map((entry) => (
            <button
              className={menuStyles.item}
              disabled={busyKey !== null}
              key={keyOf(entry)}
              onClick={() => void open(entry)}
              role="menuitem"
              type="button"
            >
              <Icon name="list" size="sm" />
              {busyKey === keyOf(entry) ? copy.printMenu.opening : labelOf(entry, receiptCount)}
            </button>
          ))}
          <p className={menuStyles.hint}>{copy.printMenu.hint}</p>
        </div>
      ) : null}
    </div>
  );
}
