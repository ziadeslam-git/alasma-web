# T005 · تأكيد books[] وitemsCount وsuggestions (F-A5)

Status: Ready Depends on: —

## What

From the plan, المرحلة A, row F-A5:

- What: تأكيد books[] وitemsCount وsuggestions.
- Why: ماتراجعتش.
- How: قراءة schema مقابل الكود.
- Location: admin-orders, cart, search.
- Validation: تقرير wired/not.

## Why

Fields that the API sends may not be shown.

## How

Already found (schema `src/shared/lib/api/openapi.json` against the code at a693eae):

| Field           | Schema                                                               | Code                                                                                                           | Wired     |
| --------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------- |
| `books`         | `AdminOrderListItemDto.books`                                        | `admin-orders/components/orders-columns.tsx`: the "books" column shows `itemsCount`                            | No        |
| `paymentStatus` | `AdminOrderListItemDto.paymentStatus`                                | same file: the column shows a dash                                                                             | No        |
| `itemsCount`    | `AdminOrderListItemDto`, `CartDto` (also `totalQuantity`)            | orders column uses it; `cart/components/mini-cart.tsx` sums quantities and says "the API sends no count field" | Partly    |
| `suggestions`   | `/search/suggest` and `/search/suggestions` (`SearchSuggestionsDto`) | `search/api/get-suggestions.ts` calls `/search/suggest`                                                        | Old route |

Steps: wire `books` and `paymentStatus` in the orders list, read the cart count from the API, and move search to
`/search/suggestions` if it replaces the old route; one small change each, with unit tests.

## Acceptance Criteria

- [x] A wired / not wired table with file paths — see How.
- [ ] Each "No" row is wired or recorded as not wanted.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
