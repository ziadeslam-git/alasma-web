import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminReservation = components['schemas']['ReservationDto'];
export type AdminReservationList = components['schemas']['PagedResultOfReservationDto'];
export type ReservationStatus = components['schemas']['ReservationStatus'];
export type CreateReservationBody = components['schemas']['CreateReservationRequest'];
export type AdminReservationsQuery = NonNullable<
  paths['/api/v1/admin/reservations']['get']['parameters']['query']
>;
export type UpdateReservationBody = components['schemas']['UpdateReservationRequest'];

// GET /api/v1/admin/reservations (Reservations.Manage).
export async function listAdminReservations(
  query: AdminReservationsQuery,
): Promise<AdminReservationList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/reservations', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing reservation list');

  return result.data;
}

// POST /api/v1/admin/reservations: the API checks the stock; `durationDays` (1..365) is optional, the store setting applies without it.
export async function createAdminReservation(body: CreateReservationBody): Promise<void> {
  const result = await getAdminApiClient().POST('/api/v1/admin/reservations', { body });

  if (!result.data) throw new Error('Missing created reservation');
}

// POST /api/v1/admin/reservations/{id}/cancel.
export async function cancelAdminReservation(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/reservations/{id}/cancel', {
    params: { path: { id } },
  });
}

// POST /api/v1/admin/reservations/{id}/fulfill.
export async function fulfillAdminReservation(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/reservations/{id}/fulfill', {
    params: { path: { id } },
  });
}

// PUT /api/v1/admin/reservations/{id}: a new quantity and an optional new duration. 404 reservation_not_found, 409
// stock_insufficient (carries availableQuantity), 422 reservation_not_active. Only the extra copies are checked against stock.
export async function updateAdminReservation(
  id: number,
  body: UpdateReservationBody,
): Promise<AdminReservation> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/reservations/{id}', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated reservation');

  return result.data;
}
