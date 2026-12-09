import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { filenameFromContentDisposition } from '@/shared/lib/api/admin';

export type Subscriber = components['schemas']['SubscriberAdminDto'];
export type SubscriberList = components['schemas']['PagedResultOfSubscriberAdminDto'];
export type SubscriberStatus = Exclude<components['schemas']['SubscriberStatusFilter'], 'All'>;
export type SubscribersQuery = NonNullable<
  paths['/api/v1/admin/subscribers']['get']['parameters']['query']
>;
export type SubscribersExportQuery = NonNullable<
  paths['/api/v1/admin/subscribers/export']['get']['parameters']['query']
>;
export type SubscriberStats = components['schemas']['SubscriberStatsDto'];
export const BULK_DELETE_MAX = 100;
export type SubscribersFile = { blob: Blob; fileName: string };

// The exact names of the contract enum ('All' is the default, so it is never sent).
export const SUBSCRIBER_STATUSES = [
  'Active',
  'Unsubscribed',
] as const satisfies readonly SubscriberStatus[];

// GET /api/v1/admin/subscribers (Subscribers.View): newest first, with the status, the search and the page.
export async function listSubscribers(query: SubscribersQuery): Promise<SubscriberList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/subscribers', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing subscriber list');

  return result.data;
}

// GET /api/v1/admin/subscribers/stats: the totals for the cards.
export async function getSubscriberStats(): Promise<SubscriberStats> {
  const result = await getAdminApiClient().GET('/api/v1/admin/subscribers/stats', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing subscriber stats');

  return result.data;
}

// DELETE /api/v1/admin/subscribers/{id} (Users.Manage): permanent (204). 404 subscriber_not_found.
export async function deleteSubscriber(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/subscribers/{id}', { params: { path: { id } } });
}

// POST /api/v1/admin/subscribers/bulk-delete (Users.Manage): 1..100 ids, answers how many were deleted.
export async function bulkDeleteSubscribers(ids: readonly number[]): Promise<number> {
  const result = await getAdminApiClient().POST('/api/v1/admin/subscribers/bulk-delete', {
    body: { ids: [...ids] },
  });

  if (!result.data) throw new Error('Missing deleted count');

  return result.data.deleted;
}

// GET /api/v1/admin/subscribers/export: the CSV (UTF-8 with BOM) streamed by the API and audit-logged there. It is read
// as a Blob through the client so the Bearer token is sent; the name comes from Content-Disposition.
export async function exportSubscribers(
  query: SubscribersExportQuery,
  fallbackName: string,
): Promise<SubscribersFile> {
  const result = await getAdminApiClient().GET('/api/v1/admin/subscribers/export', {
    cache: 'no-store',
    params: { query },
    parseAs: 'blob',
  });

  if (!result.data) throw new Error('Missing subscribers file');

  const header = result.response.headers.get('content-disposition');

  return { blob: result.data, fileName: filenameFromContentDisposition(header) ?? fallbackName };
}
