# V2-F03 · «مفيد» و«إبلاغ» على التقييم وترتيب التقييمات

Status: To Do Depends on: —

## What

The «مفيد» and «إبلاغ» buttons under a review (flag `review-helpful`) and the sort control above the reviews (flag
`review-sort`).

## Why

- Open Questions §6 (قرار Ziad): «و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit، مهمة 64 (تكملة 2026-12-09): «أعمدة النجوم و«مفيد/إبلاغ» مطفيين بـ«قريباً»».
- `features.ts`: `review-sort` — "the API only returns the newest first".

## How

Not planned yet.

From code (c225f6b):

- `src/modules/reviews/components/reviews-list.tsx`: `FeatureGate badge="inline" feature="review-helpful"` around two
  disabled buttons (`helpful` «مفيد», `report` «إبلاغ»). `review-helpful` is also mapped to backend flag
  `Catalog.Reviews` (`feature-flags.ts`).
- `src/modules/reviews/components/book-reviews.tsx`: `FeatureGate badge="inline" feature="review-sort"`.
- The star breakdown (`review-distribution`) is V1 work: [T010](../v1/closing/T010-review-star-breakdown.md).

## Acceptance Criteria

- [ ] Each flag turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Helpful vote: signed-in only, one per customer? -> Answer: unanswered (Ziad)
- Q2: «إبلاغ» on a review: where does the moderator see reports? -> Answer: unanswered (Ziad)
- Q3: Which sort options (the frame's)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
