import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type RequestListItem = components['schemas']['RequestAdminListItemDto'];
export type RequestList = components['schemas']['PagedResultOfRequestAdminListItemDto'];
export type RequestDetails = components['schemas']['PackageRequestAdminDto'];
export type RequestStatus = components['schemas']['PackageRequestStatus'];
export type RequestsQuery = NonNullable<
  paths['/api/v1/admin/package-requests']['get']['parameters']['query']
>;
export type RequestCounts = components['schemas']['PackageRequestCountsDto'];
export type BulkStatusResult = components['schemas']['BulkPackageRequestStatusResultDto'];
export type PackageOption = { id: number; title: string };

// The answers hold the author's name, phone and email (personal data): nothing in this file logs them.
const noStore = { cache: 'no-store' } as const;

// GET /api/v1/admin/package-requests (PackageRequests.Manage): newest first, with status, package, dates, search and page.
export async function listRequests(query: RequestsQuery): Promise<RequestList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/package-requests', {
    ...noStore,
    params: { query },
  });

  if (!result.data) throw new Error('Missing request list');

  return result.data;
}

export async function getRequest(id: number): Promise<RequestDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/package-requests/{id}', {
    ...noStore,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing request');

  return result.data;
}

// PATCH .../status: 204. A move the API does not allow answers 422 package_request_invalid_transition.
export async function setRequestStatus(id: number, status: RequestStatus): Promise<void> {
  await getAdminApiClient().PATCH('/api/v1/admin/package-requests/{id}/status', {
    body: { status },
    params: { path: { id } },
  });
}

// PATCH .../notes: 204. Internal notes (at most 1000 characters); the customer never sees them.
export async function setRequestNotes(id: number, notes: string | null): Promise<void> {
  await getAdminApiClient().PATCH('/api/v1/admin/package-requests/{id}/notes', {
    body: { notes },
    params: { path: { id } },
  });
}

// GET .../file: a signed link that lives 5 minutes. The caller opens it and drops it: it is never stored or logged.
export async function getRequestFile(id: number): Promise<{ url: string }> {
  const result = await getAdminApiClient().GET('/api/v1/admin/package-requests/{id}/file', {
    ...noStore,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing file link');

  return { url: result.data.url };
}

// The package filter: GET /admin/packages needs Packages.Manage, so a user without it simply gets no package filter.
export async function listPackageOptions(): Promise<PackageOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/packages', {
    ...noStore,
    params: { query: { page: 1, pageSize: 100 } },
  });

  return (result.data?.items ?? []).map((item) => ({ id: item.id, title: item.title }));
}

// GET /api/v1/admin/package-requests/counts: the totals per status for the cards.
export async function getRequestCounts(): Promise<RequestCounts> {
  const result = await getAdminApiClient().GET('/api/v1/admin/package-requests/counts', noStore);

  if (!result.data) throw new Error('Missing request counts');

  return result.data;
}

// POST .../bulk-status: 1 to 100 ids. 200 { updated, failed: [{ id, code }] }: a request that does not exist or cannot
// make the move is listed in failed and the others still move.
export async function bulkSetRequestStatus(
  ids: number[],
  status: RequestStatus,
): Promise<BulkStatusResult> {
  const result = await getAdminApiClient().POST('/api/v1/admin/package-requests/bulk-status', {
    body: { ids, status },
  });

  if (!result.data) throw new Error('Missing bulk result');

  return result.data;
}

// POST .../{id}/reply: emails the author (204). 422 package_request_reply_empty is thrown as ApiError. The text is only
// sent, never logged.
export async function replyToRequest(id: number, message: string): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/package-requests/{id}/reply', {
    body: { message },
    params: { path: { id } },
  });
}
