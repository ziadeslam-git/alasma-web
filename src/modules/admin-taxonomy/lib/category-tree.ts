import type { AdminCategory } from '../api/categories-api';

export type CategoryRow = {
  category: AdminCategory;
  // How many categories sit directly under this one (counted from the list, not trusted from a stale field).
  childCount: number;
  depth: number;
  siblings: AdminCategory[];
};

function byOrder(a: AdminCategory, b: AdminCategory): number {
  return a.displayOrder - b.displayOrder || a.id - b.id;
}

// The flat list the API sends -> the rows of the tree in display order (parent, then its children, depth first).
// The order is the server's own `displayOrder`; nothing is renumbered here.
export function buildCategoryRows(categories: readonly AdminCategory[]): CategoryRow[] {
  const children = new Map<number | null, AdminCategory[]>();

  for (const category of categories) {
    const list = children.get(category.parentId ?? null) ?? [];

    list.push(category);
    children.set(category.parentId ?? null, list);
  }

  const rows: CategoryRow[] = [];

  function visit(parentId: number | null, depth: number) {
    const siblings = [...(children.get(parentId) ?? [])].sort(byOrder);

    for (const category of siblings) {
      rows.push({ category, childCount: children.get(category.id)?.length ?? 0, depth, siblings });
      visit(category.id, depth + 1);
    }
  }

  visit(null, 0);

  return rows;
}

// The body of PUT /categories/reorder for moving `id` one step: EVERY category under the same parent, in the new
// order. Null at the first / last place.
export function reorderBody(
  siblings: readonly AdminCategory[],
  id: number,
  step: -1 | 1,
): { categoryIds: number[]; parentId: number | null } | null {
  const ids = siblings.map((category) => category.id);
  const index = ids.indexOf(id);
  const target = index + step;

  if (index < 0 || target < 0 || target >= ids.length) return null;

  const moved = ids[index];
  const other = ids[target];

  if (moved === undefined || other === undefined) return null;

  ids[index] = other;
  ids[target] = moved;

  return { categoryIds: ids, parentId: siblings[0]?.parentId ?? null };
}

// A new category goes last under its parent: one after the highest displayOrder there (0 when it is the first).
export function nextOrder(categories: readonly AdminCategory[], parentId: number | null): number {
  const orders = categories
    .filter((category) => (category.parentId ?? null) === parentId)
    .map((category) => category.displayOrder);

  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}

// Parents are collapsed by default: a row shows only when every ancestor is in `expanded`.
export function visibleCategoryRows(
  rows: readonly CategoryRow[],
  expanded: ReadonlySet<number>,
): CategoryRow[] {
  const shown = new Set<number>();
  const result: CategoryRow[] = [];

  for (const row of rows) {
    const parentId = row.category.parentId ?? null;
    const isVisible = parentId === null || (shown.has(parentId) && expanded.has(parentId));

    if (!isVisible) continue;

    shown.add(row.category.id);
    result.push(row);
  }

  return result;
}

// The tree has two levels: only a root category can be a parent, a category that has children cannot get a parent,
// and a category is never its own parent. The category's current parent stays in the list so the box shows it.
export function parentOptions(
  categories: readonly AdminCategory[],
  editingId: number | null,
): AdminCategory[] {
  const editing = categories.find((category) => category.id === editingId);

  if (editing && categories.some((category) => category.parentId === editing.id)) return [];

  return categories.filter(
    (category) =>
      category.id !== editingId &&
      (category.parentId === null || category.id === editing?.parentId),
  );
}
