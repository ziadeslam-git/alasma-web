# V2-F31 · رد الإدارة على التقييمات

Status: To Do Depends on: —

## What

The owner replies to a review in the dashboard, and the reply shows under the review on the book page.

## Why

- Main spec (client document, نظام متكامل لإدارة تقييمات ومراجعات الكتب): «- الرد على التقييمات.»
- Main spec (V1 page, 🟠 مهم): «المراجعات والتقييمات | اعتماد أو إخفاء فقط» (V1 scope, so the reply is V2).

## How

Not planned yet.

From code (5008625): `AdminReviewDto` and `PublicReviewDto` have no reply field; `/admin/reviews` offers approve,
reject, delete and bulk.

### Screens and API

| Screen / route                         | Component(s)                                    | Endpoint (METHOD path)      | Fields shown (from the response)                                                                    | States                                        |
| -------------------------------------- | ----------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Reply in moderation · `/admin/reviews` | `admin-reviews-page.tsx`, `reviews-columns.tsx` | `GET /api/v1/admin/reviews` | `AdminReviewDto`: `title`, `comment`, `rating`, `reviewerName`, `status`; reply field and route: Q2 | saving; error; permission: `Reviews.Moderate` |

| Screen / route                           | Component(s)       | Endpoint (METHOD path)             | Fields shown (from the response)    | States                        |
| ---------------------------------------- | ------------------ | ---------------------------------- | ----------------------------------- | ----------------------------- |
| Reply on the book page · `/books/[slug]` | `reviews-list.tsx` | `GET /api/v1/books/{slug}/reviews` | `PublicReviewDto` has no reply (Q2) | hidden when there is no reply |

## Acceptance Criteria

- A reply saved in moderation shows under the approved review on the book page.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: One reply per review, editable? -> Answer: unanswered (Ziad)
- Q2: The contract (reply route, field on both DTOs). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
