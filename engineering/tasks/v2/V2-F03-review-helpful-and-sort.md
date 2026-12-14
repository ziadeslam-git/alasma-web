# V2-F03 · «مفيد» و«إبلاغ» على التقييم وترتيب التقييمات

Status: To Do Depends on: —

## What

The «مفيد» and «إبلاغ» buttons under a review (flag `review-helpful`) and the sort control above the reviews (flag
`review-sort`).

## Why

- Open Questions §6 (قرار Ziad): «و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit، مهمة 64 (تكملة 2026-12-09): «أعمدة النجوم و«مفيد/إبلاغ» مطفيين بـ«قريباً»».
- `features.ts`: `review-sort` — "the API only returns the newest first".
- Main spec (client document, نظام متكامل لإدارة تقييمات ومراجعات الكتب): «- الإبلاغ عن التقييمات المخالفة.» No
  main-spec line asks for «مفيد» votes or a review sort; their source is the Open Questions §6 decision above.

## How

Not planned yet.

From code (c225f6b):

- `src/modules/reviews/components/reviews-list.tsx`: `FeatureGate badge="inline" feature="review-helpful"` around two
  disabled buttons (`helpful` «مفيد», `report` «إبلاغ»). `review-helpful` is also mapped to backend flag
  `Catalog.Reviews` (`feature-flags.ts`).
- `src/modules/reviews/components/book-reviews.tsx`: `FeatureGate badge="inline" feature="review-sort"`.
- The star breakdown (`review-distribution`) is V1 work:
  [T010](../v1/closing/phase-2-api-gaps/T010-review-star-breakdown.md).

### Screens and API

| Screen / route                             | Component(s)                           | Endpoint (METHOD path)                                  | Fields shown (from the response)                                                                                                                                                                                | States                                                                                             |
| ------------------------------------------ | -------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Reviews on the book page · `/books/[slug]` | `book-reviews.tsx`, `reviews-list.tsx` | `GET /api/v1/books/{slug}/reviews` (`page`, `pageSize`) | `BookReviewsDto`: `items` (`PublicReviewDto`: `displayName`, `rating`, `title`, `comment`, `createdAt`), `ratingDistribution`. `PublicReviewDto` has no `id`, so a vote or report cannot name a review yet (Q4) | soon: `review-helpful` (also backend flag `Catalog.Reviews`), `review-sort`; signed-in prompt (Q1) |
|                                            |                                        | helpful vote, report, sort parameter: no route, Q4      | —                                                                                                                                                                                                               |                                                                                                    |

| Screen / route                           | Component(s)             | Endpoint (METHOD path)      | Fields shown (from the response)             | States                         |
| ---------------------------------------- | ------------------------ | --------------------------- | -------------------------------------------- | ------------------------------ |
| Reported reviews · `/admin/reviews` (Q2) | `admin-reviews-page.tsx` | `GET /api/v1/admin/reviews` | `AdminReviewDto`: no report count today (Q4) | permission: `Reviews.Moderate` |

## Acceptance Criteria

- [ ] Each flag turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Helpful vote: signed-in only, one per customer? -> Answer: unanswered (Ziad)
- Q2: «إبلاغ» on a review: where does the moderator see reports? -> Answer: unanswered (Ziad)
- Q3: Which sort options (the frame's)? -> Answer: unanswered (Ziad)
- Q4: The contract: a review id on `PublicReviewDto`, vote and report routes, a `sort` parameter on
  `GET /books/{slug}/reviews`, report counts for the moderator. No AlAsmaPro V2 task covers it. -> Answer: unanswered
  (Ziad)

## Bugs

None recorded.
