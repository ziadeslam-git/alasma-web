import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { asBlob, multipartOptions } from '@/shared/lib/api/admin';

export type AdminEvent = components['schemas']['EventAdminListItemDto'];
export type AdminEventDetails = components['schemas']['EventAdminDetailsDto'];
export type AdminEventList = components['schemas']['PagedResultOfEventAdminListItemDto'];
export type AdminEventsQuery = NonNullable<
  paths['/api/v1/admin/events']['get']['parameters']['query']
>;

export const EVENT_DETAILS_MAX = 20000;

// GET /api/v1/admin/events (Content.Manage + the Marketing.Events flag). The frame has no filter, so only the page goes.
export async function listAdminEvents(query: AdminEventsQuery): Promise<AdminEventList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/events', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing event list');

  return result.data;
}

// GET /api/v1/admin/events/{id}: the list item has no description, so an edit reads the full event.
export async function getAdminEvent(id: number): Promise<AdminEventDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/events/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing event');

  return result.data;
}

// POST /api/v1/admin/events (multipart). 409 events_slug_taken, 422 events_dates_invalid.
export async function createAdminEvent(form: FormData): Promise<void> {
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/events', {
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing created event');
}

// PUT /api/v1/admin/events/{id} (multipart).
export async function updateAdminEvent(id: number, form: FormData): Promise<void> {
  const result = await getAdminUploadApiClient().PUT('/api/v1/admin/events/{id}', {
    params: { path: { id } },
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing updated event');
}

// DELETE /api/v1/admin/events/{id}: permanent (204).
export async function deleteAdminEvent(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/events/{id}', { params: { path: { id } } });
}
