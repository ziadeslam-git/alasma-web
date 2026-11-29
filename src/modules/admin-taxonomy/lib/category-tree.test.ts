import { describe, expect, it } from 'vitest';

import type { AdminCategory } from '../api/categories-api';
import { buildCategoryRows, nextOrder, parentOptions, reorderBody } from './category-tree';

function category(id: number, parentId: number | null, displayOrder: number): AdminCategory {
  return {
    booksCount: 0,
    childrenCount: 0,
    createdAt: '2026-11-01T10:00:00Z',
    displayOrder,
    id,
    imageUrl: null,
    isActive: true,
    name: `c${id}`,
    parentId,
    slug: `c${id}`,
    updatedAt: null,
  };
}

// 1 (order 1) with children 3 (order 0) and 4 (order 1); 2 (order 0) is a root; 5 is a child of 3.
const TREE = [
  category(1, null, 1),
  category(2, null, 0),
  category(3, 1, 0),
  category(4, 1, 1),
  category(5, 3, 0),
];

describe('category tree', () => {
  it('lists parents then children, depth first, in displayOrder', () => {
    const rows = buildCategoryRows(TREE);

    expect(rows.map((row) => row.category.id)).toEqual([2, 1, 3, 5, 4]);
    expect(rows.map((row) => row.depth)).toEqual([0, 0, 1, 2, 1]);
  });

  it('moves one step by swapping with the neighbour and lists EVERY sibling', () => {
    const roots = buildCategoryRows(TREE)[0]?.siblings ?? [];

    expect(reorderBody(roots, 2, 1)).toEqual({ categoryIds: [1, 2], parentId: null });
    expect(reorderBody(roots, 1, -1)).toEqual({ categoryIds: [1, 2], parentId: null });

    const children = buildCategoryRows(TREE)[2]?.siblings ?? [];

    expect(reorderBody(children, 3, 1)).toEqual({ categoryIds: [4, 3], parentId: 1 });
  });

  it('does not move the first up, the last down, or an unknown id', () => {
    const roots = buildCategoryRows(TREE)[0]?.siblings ?? [];

    expect(reorderBody(roots, 2, -1)).toBeNull();
    expect(reorderBody(roots, 1, 1)).toBeNull();
    expect(reorderBody(roots, 99, 1)).toBeNull();
  });

  it('offers every category as parent for a new one, and never itself or its descendants', () => {
    expect(parentOptions(TREE, null)).toHaveLength(5);
    expect(parentOptions(TREE, 1).map((item) => item.id)).toEqual([2]);
    expect(parentOptions(TREE, 3).map((item) => item.id)).toEqual([1, 2, 4]);
  });

  it('puts a new category after the highest order under its parent', () => {
    expect(nextOrder(TREE, null)).toBe(2);
    expect(nextOrder(TREE, 1)).toBe(2);
    expect(nextOrder(TREE, 5)).toBe(0);
  });
});
