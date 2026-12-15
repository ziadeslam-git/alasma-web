import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type BookRequest = components['schemas']['BookRequestDto'];
export type BookRequestList = components['schemas']['PagedResultOfBookRequestDto'];
export type BookRequestDetails = components['schemas']['BookRequestDetailsDto'];
export type BookRequestCounts = components['schemas']['BookRequestCountsDto'];
export type BookRequestKind = components['schemas']['BookChangeKind'];
export type BookRequestStatus = components['schemas']['BookChangeStatus'];
export type BookRequestsQuery = NonNullable<
  paths['/api/v1/admin/book-requests']['get']['parameters']['query']
>;

const noStore = { cache: 'no-store' } as const;

// GET /api/v1/admin/book-requests: newest first, filtered by status, kind and staff member.
export async function listBookRequests(query: BookRequestsQuery): Promise<BookRequestList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/book-requests', {
    ...noStore,
    params: { query },
  });

  if (!result.data) throw new Error('Missing book request list');

  return result.data;
}

// GET /api/v1/admin/book-requests/counts (Roles.Manage): pending, approved and rejected.
export async function getBookRequestCounts(): Promise<BookRequestCounts> {
  const result = await getAdminApiClient().GET('/api/v1/admin/book-requests/counts', noStore);

  if (!result.data) throw new Error('Missing book request counts');

  return result.data;
}

// GET /api/v1/admin/book-requests/{id}: the request, its changes (the body of the book operation) and the book now.
export async function getBookRequest(id: number): Promise<BookRequestDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/book-requests/{id}', {
    ...noStore,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing book request');

  return result.data;
}

// POST /api/v1/admin/book-requests/{id}/approve: runs the real book operation with the stored changes, or with the
// owner's edited copy of them (`changes`, the same JSON shape). A failure
// (stale rowVersion, a rule, a bad payload) leaves the request pending.
export async function approveBookRequest(
  id: number,
  changes?: Record<string, unknown>,
): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/book-requests/{id}/approve', {
    body: changes ? { changes } : {},
    params: { path: { id } },
  });
}

// POST /api/v1/admin/book-requests/{id}/reject: the reason (1 to 500 characters) is shown to the staff member.
export async function rejectBookRequest(id: number, reason: string): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/book-requests/{id}/reject', {
    body: { reason },
    params: { path: { id } },
  });
}
