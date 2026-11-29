import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminPayment = components['schemas']['AdminPaymentListItemDto'];
export type AdminPaymentList = components['schemas']['PagedResultOfAdminPaymentListItemDto'];
export type AdminPaymentStatus = components['schemas']['PaymentStatus'];
export type AdminPaymentProof = components['schemas']['AdminPaymentProofDto'];
export type AdminPaymentsQuery = NonNullable<
  paths['/api/v1/admin/payments']['get']['parameters']['query']
>;

// GET /api/v1/admin/payments. With status=Submitted the API answers oldest submission first (the review queue).
export async function listAdminPayments(query: AdminPaymentsQuery): Promise<AdminPaymentList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/payments', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing admin payment list');

  return result.data;
}

// How many payments have a status: one request for one row, only totalCount is read (the summary cards).
export async function countAdminPayments(status: AdminPaymentStatus): Promise<number> {
  const list = await listAdminPayments({ page: 1, pageSize: 1, status });

  return list.totalCount;
}

// POST approve: payment Approved and order Confirmed in one transaction. 422 payment_not_submitted when someone got
// there first, 404 payment_not_found. The body is empty.
export async function approveAdminPayment(id: string): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/payments/{id}/approve', {
    params: { path: { id } },
  });
}

// POST reject: the order goes back to PendingPayment and the customer gets an email with the reason (max 500).
export async function rejectAdminPayment(id: string, reason: string): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/payments/{id}/reject', {
    body: { reason },
    params: { path: { id } },
  });
}

// GET proof: a short-lived signed link to the receipt image. Asked for at the click, never stored or logged.
export async function getAdminPaymentProof(id: string): Promise<AdminPaymentProof> {
  const result = await getAdminApiClient().GET('/api/v1/admin/payments/{id}/proof', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing payment proof');

  return result.data;
}
