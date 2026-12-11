import { getAdminApiClient } from '@/modules/auth';
import { ROLES } from '@/shared/config/admin-permissions';
import type { components } from '@/shared/lib/api';

export type CatalogItem = components['schemas']['PermissionCatalogItem'];
export type FeatureSwitch = components['schemas']['FeatureSwitchItem'];
export type RolePermission = components['schemas']['RolePermissionItem'];
export type PermissionChange = components['schemas']['RolePermissionChangeDto'];
export type UserPermission = components['schemas']['UserPermissionItem'];
export type UserPermissions = components['schemas']['UserPermissionsResponse'];
export type HistoryPage = components['schemas']['PagedResultOfRolePermissionChangeDto'];

// Only the Admin role is managed here (custom roles and per-admin overrides are V2); any other name is a 403 from the
// API (roles_role_not_manageable).
export const MANAGED_ROLE = ROLES.admin;

const path = { role: MANAGED_ROLE };

// GET /api/v1/admin/permissions/catalog (Roles.Manage): every permission with its Arabic name, group and flags.
export async function getCatalog(): Promise<CatalogItem[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/permissions/catalog', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing permission catalog');

  return result.data;
}

// GET /api/v1/admin/roles/{role}/permissions: what the role holds now, and whether a developer flag blocks it.
export async function getRolePermissions(): Promise<RolePermission[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/roles/{role}/permissions', {
    cache: 'no-store',
    params: { path },
  });

  if (!result.data) throw new Error('Missing role permissions');

  return result.data.permissions;
}

// GET /api/v1/admin/roles/{role}/features: the feature switches (Off / Partial / On) of the role.
export async function getRoleFeatures(): Promise<FeatureSwitch[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/roles/{role}/features', {
    cache: 'no-store',
    params: { path },
  });

  if (!result.data) throw new Error('Missing role features');

  return result.data.features;
}

// PATCH .../permissions/{permission} {enabled}: idempotent, the answer is the permission as the server holds it.
export async function setPermission(permission: string, enabled: boolean): Promise<RolePermission> {
  const result = await getAdminApiClient().PATCH(
    '/api/v1/admin/roles/{role}/permissions/{permission}',
    { body: { enabled }, params: { path: { permission, role: MANAGED_ROLE } } },
  );

  if (!result.data) throw new Error('Missing saved permission');

  return result.data;
}

// PATCH .../features/{feature} {enabled}: switches the whole feature; the answer is the feature as it stands.
export async function setFeature(feature: string, enabled: boolean): Promise<FeatureSwitch> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/roles/{role}/features/{feature}', {
    body: { enabled },
    params: { path: { feature, role: MANAGED_ROLE } },
  });

  if (!result.data) throw new Error('Missing saved feature');

  return result.data;
}

// POST .../permissions/reset: the role goes back to its default permissions.
export async function resetPermissions(): Promise<RolePermission[]> {
  const result = await getAdminApiClient().POST('/api/v1/admin/roles/{role}/permissions/reset', {
    params: { path },
  });

  if (!result.data) throw new Error('Missing reset permissions');

  return result.data.permissions;
}

// GET .../permissions/history?page&pageSize: newest first. The endpoint has no filter of its own.
export async function getHistory(page: number, pageSize: number): Promise<HistoryPage> {
  const result = await getAdminApiClient().GET('/api/v1/admin/roles/{role}/permissions/history', {
    cache: 'no-store',
    params: { path, query: { page, pageSize } },
  });

  if (!result.data) throw new Error('Missing permission history');

  return result.data;
}

// GET /api/v1/admin/users/{id}/permissions (Roles.Manage, owner or developer only): one Admin account's permissions. Each
// item holds the role's value (fromRole), the account's own override (true adds, false removes, null follows the role)
// and the effective value (enabled). Another role is a 403 roles_role_not_manageable, an unknown account a 404.
export async function getUserPermissions(id: number): Promise<UserPermissions> {
  const result = await getAdminApiClient().GET('/api/v1/admin/users/{id}/permissions', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing user permissions');

  return result.data;
}

// PATCH .../users/{id}/permissions/{permission} {enabled}: a value equal to the role's clears the override, so the
// account follows the role again. The answer is the permission as the server holds it; it applies on the next request.
export async function setUserPermission(
  id: number,
  permission: string,
  enabled: boolean,
): Promise<UserPermission> {
  const result = await getAdminApiClient().PATCH(
    '/api/v1/admin/users/{id}/permissions/{permission}',
    { body: { enabled }, params: { path: { id, permission } } },
  );

  if (!result.data) throw new Error('Missing saved user permission');

  return result.data;
}
