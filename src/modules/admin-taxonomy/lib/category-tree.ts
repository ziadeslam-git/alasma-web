import type { AdminCategory } from '../api/categories-api';

export type CategoryRow = { category: AdminCategory; depth: number; siblings: AdminCategory[] };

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
      rows.push({ category, depth, siblings });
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

// A category can not become a child of itself or of one of its own descendants (the API answers 422
// categories_parent_cycle; the select simply does not offer them).
export function parentOptions(
  categories: readonly AdminCategory[],
  editingId: number | null,
): AdminCategory[] {
  if (editingId === null) return [...categories];

  const blocked = new Set<number>([editingId]);
  let isGrowing = true;

  while (isGrowing) {
    isGrowing = false;

    for (const category of categories) {
      if (
        category.parentId !== null &&
        blocked.has(category.parentId) &&
        !blocked.has(category.id)
      ) {
        blocked.add(category.id);
        isGrowing = true;
      }
    }
  }

  return categories.filter((category) => !blocked.has(category.id));
}
