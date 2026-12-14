# T010 · توزيع النجوم في «آراء القراء»

Status: Done Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan, "📌 لسه مفتوح": توزيع النجوم في «آراء القراء» مكتوب عليه «قريباً»: الـ API مش بيرجّع عدد كل نجمة (محتاج
باك). كتابة التقييم ومراجعته في الداشبورد شغالين.
"✅ FE-9: توصيل بيانات الباك الجديدة (2026-12-14)": النتيجة: ... وتوزيع النجوم.

## Implemented

- The contract was synced in a693eae: `BookReviewsDto.ratingDistribution` (from AlAsmaPro f09d5ea) is in
  `src/shared/lib/api/openapi.json`.
- `RatingBars` draws one `<progress>` per star from `ratingDistribution` (`max` = the sum of the counts), each with an
  accessible label from `messages.reviews.starCount`.
- `review-distribution` is `live` in `features.ts` ("ratingDistribution of GET /books/{slug}/reviews").

## Where

- `src/modules/reviews/components/rating-bars.tsx`, `book-reviews.tsx`, `reviews.module.css`.
- `src/modules/reviews/api/reviews-api.ts` — `ReviewsPage['ratingDistribution']`.
- `src/shared/config/features.ts` — `review-distribution: live`; `features.test.ts` lists it.
- `src/modules/reviews/components/reviews-section.test.tsx` — fixture with `ratingDistribution: []`.

## Acceptance

- [x] Bars come from the API counts — evidence: `rating-bars.tsx` reads `ratingDistribution`.
- [ ] A unit test with non-empty counts — none at a693eae (the fixture sends an empty list).
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

Shipped in a693eae ("feat: wire dashboard figures, offer countdown, home picks, book quotes and delivery date").
Notion FE-9 gates: 2402 tests, typecheck, lint, lint:css, format and api:check green; Playwright subset 149 passed
and 55 skipped.

## Bugs

None recorded.
