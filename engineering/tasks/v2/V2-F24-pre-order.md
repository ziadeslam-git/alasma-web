# V2-F24 · الطلب المسبق للكتب غير المتاحة

Status: To Do Depends on: —

## What

Pre-order for an out-of-stock book: the «متاح للطلب المسبق» state on the book page and a pre-order path through
checkout.

## Why

- Main spec (client document, الكتب غير المتاحة والطلب المسبق): «- إتاحة الطلب المسبق لهذه الكتب.» and «يلزم توضيح آلية
  الطلب المسبق للعميل، ومتى يُحصّل المبلغ، وكيف تُحدّث حالة الطلب عند عودة الكتاب للتوفر».
- Main spec (client document, توضيح حالة توافر الكتاب): «تُعرض حالة توافر الكتاب بوضوح في صفحة الكتاب وفق حالته الفعلية:
  «متاح»، أو «نفد من المخزون»، أو «متاح للطلب المسبق».»
- Main spec (V1 page, §9 خارج V1): «الطلب المسبق». The PRD non-goal says «الطلب المسبق (يُستبدل بـ «نفد» و«أبلغني عند
  التوفر»)» for V1, which is [V2-17](V2-17-notify-me-and-cart-reminder.md).

## How

Not planned yet.

From code (5008625):

- `BookStockStatus` is `InStock`, `LowStock`, `OutOfStock`; no pre-order value. `book-details-view.tsx` and
  `book-card.tsx` show «نفد» for `OutOfStock`.
- No flag in `features.ts`.

### Screens and API

| Screen / route                                           | Component(s)                             | Endpoint (METHOD path)                          | Fields shown (from the response)                     | States                                                                                          |
| -------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Book page and card availability · `/books/[slug]`, lists | `book-details-view.tsx`, `book-card.tsx` | `GET /api/v1/books/{slug}`, `GET /api/v1/books` | `stockStatus`; pre-order state and expected date: Q3 | soon: a new flag key (none in `features.ts` yet); out of stock without pre-order stays as today |

| Screen / route                            | Component(s)                         | Endpoint (METHOD path)                           | Fields shown (from the response)                                                                         | States                                          |
| ----------------------------------------- | ------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Pre-order checkout · `/cart`, `/checkout` | `cart-view.tsx`, `checkout-page.tsx` | `POST /api/v1/cart/items`, `POST /api/v1/orders` | `CartLineDto` (`kind`, `warnings`) and `CreateOrderRequest` have no pre-order line or payment timing: Q3 | loading; error; pre-order note on the line (Q1) |

| Screen / route                                            | Component(s)         | Endpoint (METHOD path)     | Fields shown (from the response)                     | States                    |
| --------------------------------------------------------- | -------------------- | -------------------------- | ---------------------------------------------------- | ------------------------- |
| Pre-orders in admin · `/admin/orders` (filter or tab, Q2) | `orders-columns.tsx` | `GET /api/v1/admin/orders` | `AdminOrderListItemDto` has no pre-order marker (Q3) | permission: `Orders.View` |

## Acceptance Criteria

- The book page shows the three states of the client document from API data only.
- A pre-order goes through checkout with the payment timing Ziad picks (Q1).
- The owner sees pre-orders apart from ready orders (Q2).

## Blockers

- No pre-order state or order type in the contract. No AlAsmaPro V2 task covers it, so the contract is an Open Question.
- PRD and client document disagree on pre-order (Q4).

## Open Questions

- Q1: When is a pre-order paid (at order, or when the book is back)? -> Answer: unanswered (Ziad)
- Q2: How does the owner see and release pre-orders when stock returns? -> Answer: unanswered (Ziad)
- Q3: The contract: a stock status or flag per book, an expected date, pre-order lines in cart and order DTOs. ->
  Answer: unanswered (Ziad)
- Q4: Does pre-order replace notify-me ([V2-17](V2-17-notify-me-and-cart-reminder.md)) or sit beside it? -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
