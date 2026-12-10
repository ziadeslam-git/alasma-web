import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { filenameFromContentDisposition } from '@/shared/lib/api/admin';

export type AuditItem = components['schemas']['AuditLogItemDto'];
export type AuditList = components['schemas']['PagedResultOfAuditLogItemDto'];
export type AuditAction = components['schemas']['AuditAction'];
export type AuditQuery = NonNullable<
  paths['/api/v1/admin/audit-logs']['get']['parameters']['query']
>;
export type AuditExportQuery = NonNullable<
  paths['/api/v1/admin/audit-logs/export']['get']['parameters']['query']
>;
export type AuditFile = { blob: Blob; fileName: string };
export type StaffOption = { id: number; name: string };
export type AuditDetails = components['schemas']['AuditLogDetailsDto'];
export type EmailItem = components['schemas']['NotificationLogItemDto'];
export type EmailList = components['schemas']['PagedResultOfNotificationLogItemDto'];
export type EmailStatus = components['schemas']['NotificationStatus'];
export type EmailQuery = NonNullable<
  paths['/api/v1/admin/notifications-log']['get']['parameters']['query']
>;

// The logs hold staff names, network addresses and (partly masked) customer emails: nothing in this file logs an answer.
const noStore = { cache: 'no-store' } as const;

// GET /api/v1/admin/audit-logs (Audit.View): newest first. The range is at most 92 days; no dates = the last 92 days.
// The list never carries old or new values.
export async function listAuditLogs(query: AuditQuery): Promise<AuditList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/audit-logs', {
    ...noStore,
    params: { query },
  });

  if (!result.data) throw new Error('Missing audit list');

  return result.data;
}

// GET /api/v1/admin/notifications-log (Audit.View): newest first; the address comes partly masked from the API.
export async function listEmailLog(query: EmailQuery): Promise<EmailList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/notifications-log', {
    ...noStore,
    params: { query },
  });

  if (!result.data) throw new Error('Missing email log');

  return result.data;
}

// POST .../{id}/retry: 202 with no body. 422 notification_already_sent / notification_not_retryable, 404, 409
// notification_queue_busy are thrown as ApiError by the admin client.
export async function retryEmail(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/notifications-log/{id}/retry', {
    params: { path: { id } },
  });
}

// GET /api/v1/admin/audit-logs/{id} (Audit.View): the changed fields with their old and new values. 404
// audit_log_not_found is thrown as ApiError by the admin client.
export async function getAuditLog(id: number): Promise<AuditDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/audit-logs/{id}', {
    ...noStore,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing audit details');

  return result.data;
}

// GET /api/v1/admin/audit-logs/export: the CSV streamed by the API (the same filters and 92 day range as the list, no
// paging; the export is audit-logged there). It is read as a Blob through the client so the Bearer token is sent; the
// name comes from Content-Disposition. Nothing about the file is logged or stored.
export async function exportAuditLogs(
  query: AuditExportQuery,
  fallbackName: string,
): Promise<AuditFile> {
  const result = await getAdminApiClient().GET('/api/v1/admin/audit-logs/export', {
    ...noStore,
    params: { query },
    parseAs: 'blob',
  });

  if (!result.data) throw new Error('Missing audit file');

  const header = result.response.headers.get('content-disposition');

  return { blob: result.data, fileName: filenameFromContentDisposition(header) ?? fallbackName };
}

const STAFF_ROLES = ['SuperAdmin', 'Admin', 'Developer'] as const;
const STAFF_PAGE_SIZE = 100;

// The staff accounts of the "who" filter: GET /admin/users once per staff role (Users.View). An account without that
// permission (or a failed call) simply gets no list, and the page hides the filter.
export async function listStaffOptions(): Promise<StaffOption[]> {
  const api = getAdminApiClient();
  const answers = await Promise.allSettled(
    STAFF_ROLES.map((role) =>
      api.GET('/api/v1/admin/users', {
        ...noStore,
        params: { query: { page: 1, pageSize: STAFF_PAGE_SIZE, role } },
      }),
    ),
  );
  const byId = new Map<number, StaffOption>();

  for (const answer of answers) {
    if (answer.status !== 'fulfilled') continue;

    for (const item of answer.value.data?.items ?? [])
      byId.set(item.id, { id: item.id, name: item.name });
  }

  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}
