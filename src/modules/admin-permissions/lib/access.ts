import type { CatalogItem, PermissionChange, RolePermission } from '../api/permissions-api';

export type PermissionRow = {
  catalog: CatalogItem;
  enabled: boolean;
  // A developer flag holds the permission off whatever the owner's switch says.
  isBlocked: boolean;
  // Roles.Manage and the like are never grantable to a role: the switch is drawn but cannot be turned on.
  isGrantable: boolean;
};

export type PermissionGroup = { name: string; rows: PermissionRow[] };

// Optimistic values of the switches that are being saved (key -> the value the user asked for).
export type Optimistic = Readonly<Record<string, boolean>>;

// The catalog decides what exists and in which order; the role's own list decides the state. A catalog entry the role
// list does not mention is simply off. The groups keep the order in which the catalog first names them.
export function buildGroups(
  catalog: readonly CatalogItem[],
  permissions: readonly RolePermission[],
  optimistic: Optimistic,
  fallbackGroup: string,
): PermissionGroup[] {
  const held = new Map(permissions.map((permission) => [permission.key, permission]));
  const groups = new Map<string, PermissionRow[]>();

  for (const item of catalog) {
    const permission = held.get(item.key);
    const row: PermissionRow = {
      catalog: item,
      enabled: optimistic[item.key] ?? permission?.enabled ?? false,
      isBlocked: permission?.blockedByFeature ?? false,
      isGrantable: item.isGrantable,
    };
    const name = item.group.trim() === '' ? fallbackGroup : item.group;

    groups.set(name, [...(groups.get(name) ?? []), row]);
  }

  return [...groups.entries()].map(([name, rows]) => ({ name, rows }));
}

// "{count} of {max}" style texts: the Arabic sentence keeps its own word order.
export function fillTemplate(template: string, values: Record<string, number | string>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

export const CHANGE_FILTER_KEY = 'change';

// The history endpoint has no filter, so the type filter is applied to the page that is on screen.
export function filterHistory(
  items: readonly PermissionChange[],
  change: string | undefined,
): PermissionChange[] {
  if (change === undefined || change === '') return [...items];

  return items.filter((item) => item.change === change);
}
