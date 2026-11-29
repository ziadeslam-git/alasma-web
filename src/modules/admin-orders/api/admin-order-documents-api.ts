import { getAdminApiClient } from '@/modules/auth';

// The three printable pages are full HTML documents behind the Bearer token (A4, RTL, an inline SVG QR, no-store), so
// they are fetched as text and shown in a tab by openProtectedDocument. A 422 says why the page is not available yet.
function requireHtml(html: string | undefined): string {
  if (!html) throw new Error('Missing printable document');

  return html;
}

// GET /api/v1/admin/orders/{id}/invoice: Confirmed through Delivered, 422 invoice_not_available otherwise.
export async function getAdminOrderInvoiceHtml(orderId: string): Promise<string> {
  const result = await getAdminApiClient().GET('/api/v1/admin/orders/{id}/invoice', {
    cache: 'no-store',
    params: { path: { id: orderId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}

// GET /api/v1/admin/orders/{id}/shipping-label: same states, 422 shipping_label_not_available otherwise.
export async function getAdminOrderShippingLabelHtml(orderId: string): Promise<string> {
  const result = await getAdminApiClient().GET('/api/v1/admin/orders/{id}/shipping-label', {
    cache: 'no-store',
    params: { path: { id: orderId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}

// GET /api/v1/admin/payments/{id}/receipt: an Approved payment only, 422 payment_receipt_not_available otherwise.
export async function getAdminPaymentReceiptHtml(paymentId: string): Promise<string> {
  const result = await getAdminApiClient().GET('/api/v1/admin/payments/{id}/receipt', {
    cache: 'no-store',
    params: { path: { id: paymentId } },
    parseAs: 'text',
  });

  return requireHtml(result.data);
}
