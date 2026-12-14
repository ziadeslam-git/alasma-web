# T011 · عداد العروض

Status: Done Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan, "2026-12-14: الأغلفة وجدول الأكثر مبيعاً": ⏳ محتاج باك: تاريخ انتهاء الخصم في الـ API العام (عداد
العروض). Also in "مؤجّل V2 · فرونت soon": عداد العروض (moved into V1 by the 12-14 list).
"✅ FE-9 (2026-12-14)": النتيجة: ... عداد الخصم وتاريخ نهايته.

## Implemented

- Contract synced in a693eae: `BookCardDto.discountEndsAt` (AlAsmaPro T001, commit 308b174).
- `Countdown` (`src/shared/ui/countdown`): days / hours / minutes / seconds boxes of the `.cd` element of
  `design/Offers.dc.html`, drawn in the browser only, ticking every second, gone when the time is up.
- The offers banner counts down to the discount that ends first among the discounted books; no countdown when no
  book has `discountEndsAt`.
- A book card with a running discount and an end date shows "until {date}" (`messages.countdown.until`).
- The book page shows the same "until {date}" line with its own `Countdown` beside the price.

## Where

- `src/shared/ui/countdown/countdown.tsx`, `countdown.module.css`, `index.ts`.
- `src/modules/offers/components/offers-view.tsx` — `endsFirst`, `offers.module.css`.
- `src/modules/catalog/components/book-card.tsx` — `styles.until`.
- `src/modules/catalog/components/book-details-view.tsx` — `styles.offerEnds`.
- `src/shared/ui/countdown/countdown.test.tsx` — "counts down to the end and then leaves".

## Acceptance

- [x] The countdown uses the API end date; nothing shows when null — evidence: `countdown.test.tsx`,
      `offers-view.tsx`.
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

- The flag entry `offers-countdown` in `src/shared/config/features.ts` still reads `soon`, but no component reads it
  at a693eae: the countdown is not behind a `FeatureGate`. The entry is stale.
- The card and book page "until" lines have no unit test.

## Bugs

None recorded.
