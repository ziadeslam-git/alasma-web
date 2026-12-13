import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type PublisherStaff = components['schemas']['PublisherStaffDto'];
export type CreatePublisherStaffBody = components['schemas']['CreatePublisherStaffRequest'];
export type PublisherOption = components['schemas']['AdminPublisherOptionDto'];

const noStore = { cache: 'no-store' } as const;
const OPTIONS_PAGE_SIZE = 100;
// A safety stop for the page loop below (the API pages at 100): 20 pages is 2000 publishers.
const MAX_OPTION_PAGES = 20;

// GET /api/v1/admin/publisher-staff (Roles.Manage, owner or developer only): every PublisherStaff account with its
// linked publishers, by name. Not paged. Names, emails and phones are only rendered.
export async function listPublisherStaff(): Promise<PublisherStaff[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/publisher-staff', noStore);

  if (!result.data) throw new Error('Missing publisher staff list');

  return result.data.items;
}

// POST /api/v1/admin/publisher-staff: creates the account (role PublisherStaff) linked to 1 to 50 external publishers.
// Like POST /admin/staff, the API emails the person a link to set the password, so no password is sent or shown here.
export async function createPublisherStaff(
  body: CreatePublisherStaffBody,
): Promise<PublisherStaff> {
  const result = await getAdminApiClient().POST('/api/v1/admin/publisher-staff', { body });

  if (!result.data) throw new Error('Missing publisher staff account');

  return result.data;
}

// PUT /api/v1/admin/publisher-staff/{id}/publishers: the account's publishers become exactly this list.
export async function setStaffPublishers(id: number, publisherIds: number[]): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/publisher-staff/{id}/publishers', {
    body: { publisherIds },
    params: { path: { id } },
  });
}

// GET /api/v1/admin/publishers/options (every page): the publishers a staff member can be linked to. The house publisher
// (isOwn) is left out, the API refuses it (422 publisher_staff_own_publisher).
export async function listLinkablePublishers(): Promise<PublisherOption[]> {
  const api = getAdminApiClient();
  const options: PublisherOption[] = [];

  for (let page = 1; page <= MAX_OPTION_PAGES; page += 1) {
    const result = await api.GET('/api/v1/admin/publishers/options', {
      ...noStore,
      params: { query: { page, pageSize: OPTIONS_PAGE_SIZE } },
    });

    if (!result.data) throw new Error('Missing publisher options');

    options.push(...result.data.items);
    if (!result.data.hasNextPage) break;
  }

  return options.filter((option) => !option.isOwn);
}

export type StaffActivity = components['schemas']['StaffActivityDto'];

// GET /api/v1/admin/publisher-staff/{id}/activity: the totals and the latest requests of one staff member.
export async function getStaffActivity(id: number): Promise<StaffActivity> {
  const { data } = await getAdminApiClient().GET('/api/v1/admin/publisher-staff/{id}/activity', {
    cache: 'no-store',
    params: { path: { id }, query: { page: 1, pageSize: 20 } },
  });

  return data as StaffActivity;
}
