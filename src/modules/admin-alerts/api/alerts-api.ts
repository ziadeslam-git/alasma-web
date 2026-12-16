import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type OrderAlert = components['schemas']['OrderAlertDto'];
export type AlertList = components['schemas']['PagedResultOfOrderAlertDto'];
export type AlertStatus = components['schemas']['OrderAlertStatus'];
export type AlertType = components['schemas']['OrderAlertType'];

// GET /api/v1/admin/alerts?status=Open|Resolved&type&q&page&pageSize. The API pages, orders and filters the list;
// nothing is sorted, counted or filtered here.
export type AlertFilters = { q?: string; status: AlertStatus; type?: AlertType };

export async function listAlerts(
  filters: AlertFilters,
  page: number,
  pageSize: number,
): Promise<AlertList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/alerts', {
    cache: 'no-store',
    params: { query: { page, pageSize, ...filters } },
  });

  if (!result.data) throw new Error('Missing alert list');

  return result.data;
}

// PATCH /api/v1/admin/alerts/{id}/resolve with the note. 422 alert_already_resolved when someone else closed it first,
// 404 when it is gone. Answers the saved alert.
export async function resolveAlert(id: number, resolutionNote: string): Promise<OrderAlert> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/alerts/{id}/resolve', {
    body: { resolutionNote },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing resolved alert');

  return result.data;
}
