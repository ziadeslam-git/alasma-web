import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { printDocument } from '@/shared/lib/print-document';

import {
  getAdminOrderInvoiceHtml,
  getAdminOrderShippingLabelHtml,
  getAdminPaymentReceiptHtml,
} from '../api/admin-order-documents-api';
import type { PrintableDocument } from './printable-documents';

const printCopy = messages.admin.orderDetails.printMenu;
const NOT_FOUND_STATUS = 404;
// The 404 codes that name a missing order or payment. A 404 with no such code is the closed Orders.InvoicePrint flag.
const MISSING_CODES: readonly string[] = ['order_not_found', 'payment_not_found'];

function loaderOf(document: PrintableDocument, orderId: string): () => Promise<string> {
  if (document.kind === 'invoice') return () => getAdminOrderInvoiceHtml(orderId);
  if (document.kind === 'shippingLabel') return () => getAdminOrderShippingLabelHtml(orderId);

  return () => getAdminPaymentReceiptHtml(document.paymentId);
}

// Fetches one printable page and opens the print dialog for it (the dialog also saves it as a PDF).
export function openOrderDocument(document: PrintableDocument, orderId: string): Promise<void> {
  return printDocument(loaderOf(document, orderId));
}

// The Arabic text for a failed print: a closed flag or the API's own error.
export function printFailureMessage(cause: unknown): string {
  if (!(cause instanceof ApiError)) return printCopy.failed;
  if (cause.status === NOT_FOUND_STATUS && !MISSING_CODES.includes(cause.code ?? '')) {
    return printCopy.unavailable;
  }

  return getAdminErrorMessage(mapApiError(cause).messageKey);
}
