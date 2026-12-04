import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminReservation = components['schemas']['ReservationDto'];
export type AdminReservationList = components['schemas']['PagedResultOfReservationDto'];
export type ReservationStatus = components['schemas']['ReservationStatus'];
export type CreateReservationBody = components['schemas']['CreateReservationRequest'];
export type AdminReservationsQuery = NonNullable<
  paths['/api/v1/admin/reservations']['get']['parameters']['query']
>;
export type BookOption = components['schemas']['BookAdminListItemDto'];

export const BOOK_OPTIONS_LIMIT = 100;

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

// POST /api/v1/admin/reservations: the API checks the stock and sets the expiry (there is no duration field).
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

// GET /api/v1/admin/books: the form's book select. One page of the published books (the central page limit is 100):
// there is no options endpoint, so a shop with more books than that needs one (BACKEND REQUEST).
export async function listBookOptions(): Promise<readonly BookOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query: { page: 1, pageSize: BOOK_OPTIONS_LIMIT, status: 'Published' } },
  });

  if (!result.data) throw new Error('Missing book list');

  return result.data.items;
}
