import { getAdminDownloadApiClient } from '@/modules/auth';

// The three printable pages are full HTML documents behind the Bearer token (A4, RTL, an inline SVG QR, no-store), so
// they are fetched as text and shown in a tab by openProtectedDocument. A 422 says why the page is not available yet.
function requireHtml(html: string | undefined): string {
  if (!html) throw new Error('Missing printable document');

  return html;
}

// GET /api/v1/admin/orders/{id}/invoice: Confirmed through Delivered, 422 invoice_not_available otherwise.
export async function getAdminOrderInvoiceHtml(orderId: string): Promise<string> {
  const result = await getAdminDownloadApiClient().GET('/api/v1/admin/orders/{id}/invoice', {
    cache: 'no-store',
    params: { path: { id: orderId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}

// GET /api/v1/admin/orders/{id}/shipping-label: same states, 422 shipping_label_not_available otherwise.
export async function getAdminOrderShippingLabelHtml(orderId: string): Promise<string> {
  const result = await getAdminDownloadApiClient().GET('/api/v1/admin/orders/{id}/shipping-label', {
    cache: 'no-store',
    params: { path: { id: orderId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}

// GET /api/v1/admin/payments/{id}/receipt: an Approved payment only, 422 payment_receipt_not_available otherwise.
export async function getAdminPaymentReceiptHtml(paymentId: string): Promise<string> {
  const result = await getAdminDownloadApiClient().GET('/api/v1/admin/payments/{id}/receipt', {
    cache: 'no-store',
    params: { path: { id: paymentId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}

// The same three documents as real PDF files (A4/A6, RTL, with the QR), for the download buttons. Same rules and the
// same 422 / 404 answers as the pages above. The bytes are read as a Blob behind the Bearer token.
function requireBlob(blob: Blob | undefined): Blob {
  if (!blob) throw new Error('Missing PDF document');

  return blob;
}

// GET /api/v1/admin/orders/{id}/invoice.pdf
export async function getAdminOrderInvoicePdf(orderId: string): Promise<Blob> {
  const result = await getAdminDownloadApiClient().GET('/api/v1/admin/orders/{id}/invoice.pdf', {
    cache: 'no-store',
    params: { path: { id: orderId } },
    parseAs: 'blob',
  });

  return requireBlob(result.data as Blob | undefined);
}

// GET /api/v1/admin/orders/{id}/shipping-label.pdf
export async function getAdminOrderShippingLabelPdf(orderId: string): Promise<Blob> {
  const result = await getAdminDownloadApiClient().GET(
    '/api/v1/admin/orders/{id}/shipping-label.pdf',
    {
      cache: 'no-store',
      params: { path: { id: orderId } },
      parseAs: 'blob',
    },
  );

  return requireBlob(result.data as Blob | undefined);
}

// GET /api/v1/admin/payments/{id}/receipt.pdf
export async function getAdminPaymentReceiptPdf(paymentId: string): Promise<Blob> {
  const result = await getAdminDownloadApiClient().GET('/api/v1/admin/payments/{id}/receipt.pdf', {
    cache: 'no-store',
    params: { path: { id: paymentId } },
    parseAs: 'blob',
  });

  return requireBlob(result.data as Blob | undefined);
}
