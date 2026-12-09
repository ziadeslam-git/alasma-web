import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type UserListItem = components['schemas']['UserListItemDto'];
export type UserList = components['schemas']['PagedResultOfUserListItemDto'];
export type UserDetails = components['schemas']['UserDetailsDto'];
export type UsersQuery = NonNullable<paths['/api/v1/admin/users']['get']['parameters']['query']>;
export type CreateStaffBody = components['schemas']['CreateStaffRequest'];

export type UserStats = components['schemas']['UserStatsDto'];

// GET /api/v1/admin/users/stats (Users.View): the totals for the cards.
export async function getUserStats(): Promise<UserStats> {
  const result = await getAdminApiClient().GET('/api/v1/admin/users/stats', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing user stats');

  return result.data;
}

// GET /api/v1/admin/users (Users.View): newest first, with the search (name, email, phone), the role, the status and
// the page. The answer holds names, emails and phones: nothing here logs it.
export async function listUsers(query: UsersQuery): Promise<UserList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/users', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing user list');

  return result.data;
}

// GET /api/v1/admin/users/{id}: the account with its orders count, the total of the non-cancelled orders and the last 5.
export async function getUser(id: number): Promise<UserDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/users/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing user');

  return result.data;
}

// PATCH /api/v1/admin/users/{id}/status (Users.Manage): 204. The API revokes the sessions at once.
export async function setUserStatus(id: number, isActive: boolean): Promise<void> {
  await getAdminApiClient().PATCH('/api/v1/admin/users/{id}/status', {
    body: { isActive },
    params: { path: { id } },
  });
}

// PUT /api/v1/admin/users/{id}/role (Users.Manage): 204.
export async function changeUserRole(id: number, role: string): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/users/{id}/role', {
    body: { role },
    params: { path: { id } },
  });
}

// POST /api/v1/admin/staff (Users.Manage): 201 with the new account. The API emails the staff member a link to set a
// password, so no password is sent or shown here.
export async function createStaff(body: CreateStaffBody): Promise<UserDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/staff', { body });

  if (!result.data) throw new Error('Missing staff account');

  return result.data;
}
