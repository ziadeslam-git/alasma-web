import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminReservationRequest = components['schemas']['ReservationRequestDto'];
export type ReservationRequestStatus = components['schemas']['ReservationRequestStatus'];
export type ReservationRequestFilter = 'open' | 'converted' | 'cancelled';

// GET /api/v1/admin/reservation-requests (Reservations.Manage, behind the Catalog.BookRequests flag: closed = 404).
// Newest first, at most 200; the status filter is lowercase.
export async function listAdminReservationRequests(
  status: ReservationRequestFilter,
): Promise<AdminReservationRequest[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/reservation-requests', {
    cache: 'no-store',
    params: { query: { status } },
  });

  if (!result.data) throw new Error('Missing reservation request list');

  return result.data;
}

// POST /api/v1/admin/reservation-requests/{id}/cancel: 204; 409 reservation_request_not_open for a converted or cancelled one.
export async function cancelAdminReservationRequest(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/reservation-requests/{id}/cancel', {
    params: { path: { id } },
  });
}
