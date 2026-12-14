# T010 · توزيع النجوم في «آراء القراء»

Status: Ready Depends on: —

## What

From the plan, "📌 لسه مفتوح": توزيع النجوم في «آراء القراء» مكتوب عليه «قريباً»: الـ API مش بيرجّع عدد كل نجمة (محتاج
باك). كتابة التقييم ومراجعته في الداشبورد شغالين.

## Why

The star bars under the average are a design element still shown as "قريباً".

## How

Already in place: the backend sends `BookReviewsDto.ratingDistribution` (commit f09d5ea "rating distribution" in
AlAsmaPro). The frontend `src/shared/lib/api/openapi.json` at 3e4c54d has no `ratingDistribution`, and
`review-distribution` is `soon` in `features.ts` ("the API sends no count per star").

Steps: `pnpm api:sync` and `pnpm api:types`; draw the bars from the API counts; flip `review-distribution` to
`live`; unit tests; screens at 390 and 1280.

## Acceptance Criteria

- [ ] Bars match the API counts.
- [ ] Screens at 390 and 1280.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
