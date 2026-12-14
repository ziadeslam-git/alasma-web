# V2-21 · سبب رفض التقييم

Status: To Do Depends on: AlAsmaPro V2-21
Pair: AlAsmaPro V2-21

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): سبب رفض التقييم. Frontend side: the reject action in `/admin/reviews`
asks for a reason and the stored reason is shown.

## Why

- Week F3: «⛔ بره الأسبوع: … رفض تقييم بسبب»؛ مهمة 28: «`reject` لازم body (`{}`). سبب الرفض ما بيتخزنش (V2) ← مفيش
  حقل سبب» و«خارج المهمة: سبب رفض (V2)».
- Main spec (client document, نظام متكامل لإدارة تقييمات ومراجعات الكتب): «إخفاء التقييمات المخالفة مع تسجيل سبب
  الإجراء.»
- Main spec (V2 page): «سبب رفض التقييم.»

## How

Not planned yet.

From code (c225f6b):

- `src/modules/admin-reviews/api/reviews-api.ts` `rejectAdminReview` sends `body: {}` ("The reason is optional and
  the page does not ask for one"); bulk reject is `POST /api/v1/admin/reviews/bulk`.
- Contract: `RejectReviewRequest { reason? }`, "at most 500 characters … the reason is not stored"; `AdminReviewDto`
  has no reason field.

### Screens and API

| Screen / route                        | Component(s)                                    | Endpoint (METHOD path)                                | Fields shown (from the response)                                                                                                                           | States                                                                                                                         |
| ------------------------------------- | ----------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Reviews moderation · `/admin/reviews` | `admin-reviews-page.tsx`, `reviews-columns.tsx` | `GET /api/v1/admin/reviews` (`status`, `bookId`, `q`) | `AdminReviewDto`: `bookTitle`, `reviewerName`, `rating`, `title`, `comment`, `isVerifiedPurchase`, `status`, `createdAt`; stored reason: no field yet (Q4) | loading; empty per status tab; error; reject dialog with the reason field (Q1 required or not); permission: `Reviews.Moderate` |
|                                       |                                                 | `GET /api/v1/admin/reviews/counts`                    | `AdminReviewCountsDto`: `pending`, `approved`, `rejected`, `total`                                                                                         |                                                                                                                                |
|                                       |                                                 | `POST /api/v1/admin/reviews/{id}/reject`              | body `RejectReviewRequest` `reason` (accepted, at most 500, not stored until AlAsmaPro V2-21)                                                              |                                                                                                                                |
|                                       |                                                 | `POST /api/v1/admin/reviews/bulk`                     | body `BulkDecideReviewsRequest` `ids`, `action`; no reason field (Q3)                                                                                      |                                                                                                                                |

| Screen / route     | Component(s)                               | Endpoint (METHOD path)             | Fields shown (from the response)                                                 | States                                       |
| ------------------ | ------------------------------------------ | ---------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------- |
| Customer side (Q2) | `reviews-list.tsx` if the customer sees it | `GET /api/v1/books/{slug}/reviews` | `PublicReviewDto` lists approved reviews only; a rejected review is never public | only if Q2 says the customer sees the reason |

## Acceptance Criteria

- [ ] The reject dialog sends the reason, and the stored reason shows where AlAsmaPro V2-21 returns it.

## Blockers

- AlAsmaPro V2-21 not built: the reason is not stored or returned.

## Open Questions

- Q1: Is the reason required or optional? -> Answer: unanswered (Ziad)
- Q2: Who sees it: the admin list only, or the customer too? -> Answer: unanswered (Ziad)
- Q3: Does bulk reject take one reason for all? -> Answer: unanswered (Ziad)
- Q4: The read contract: which DTO returns the stored reason (`AdminReviewDto` only, or the customer's review too) and
  under which field name? AlAsmaPro V2-21 names none. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
