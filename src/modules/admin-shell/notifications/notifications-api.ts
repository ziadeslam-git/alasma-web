import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminNotification = components['schemas']['AdminNotificationDto'];

// GET /api/v1/admin/notifications/unread-count (Orders.View): cheap, for the badge. Orders of the last 30 days created
// after this admin last marked the bell as read.
export async function getUnreadCount(): Promise<number> {
  const result = await getAdminApiClient().GET('/api/v1/admin/notifications/unread-count', {
    cache: 'no-store',
  });

  return result.data?.unreadCount ?? 0;
}

// GET /api/v1/admin/notifications?limit=: the newest orders (last 30 days, any status) with `isUnread` per item.
export async function listNotifications(limit: number): Promise<AdminNotification[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/notifications', {
    cache: 'no-store',
    params: { query: { limit } },
  });

  return result.data?.items ?? [];
}

// POST /api/v1/admin/notifications/read: marks everything as read for this admin only (204, safe to repeat).
export async function markNotificationsRead(): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/notifications/read');
}
