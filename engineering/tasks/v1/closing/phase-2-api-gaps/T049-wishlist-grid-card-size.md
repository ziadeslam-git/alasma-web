# T049 · حجم كارت المفضلة وكتبي زي كارت المتجر

Status: Done Depends on: —

## Required

### What

On the wishlist page a single book stretched into one very wide card on a wide screen (three equal columns of a wide
page). Cards must keep the catalog card's size whatever the count; «كتبي» uses the same grid. Asked by Ziad on 2026-12-17.

### Acceptance Criteria

- The wishlist and My Books grids use the catalog grid's steps (4 columns, 3 under 1000px, 2 under 760px) and
  `align-items: start`; a book's cover still fills its card (owner decision).
- Screenshots at 390 and 1280 with 1 and several books.

## Implemented

- `wishlist.module.css` and `my-books.module.css`: `repeat(4, …)`, 3 columns under 1000px, 2 under 760px, items start-aligned
  (the same steps as `book-grid.module.css`).

## Where

- `src/modules/wishlist/components/wishlist.module.css`, `src/modules/my-books/components/my-books.module.css`

## Acceptance

- [x] The catalog card size for 1 or many books — viewed at 1280 (1 book) and 390 (7 books).

## Notes

- Not done here: the two wishlist actions stay «قريباً»; see [T050](T050-wishlist-bulk-actions.md).
- Ziad's real-API e2e: not run.

## Bugs

None recorded.
