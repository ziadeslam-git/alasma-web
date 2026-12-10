import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AuditItem = components['schemas']['AuditLogItemDto'];
export type AuditList = components['schemas']['PagedResultOfAuditLogItemDto'];
export type AuditAction = components['schemas']['AuditAction'];
export type AuditQuery = NonNullable<
  paths['/api/v1/admin/audit-logs']['get']['parameters']['query']
>;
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
