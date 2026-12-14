# T011 · عداد العروض

Status: Ready Depends on: —

## What

From the plan, "2026-12-14: الأغلفة وجدول الأكثر مبيعاً": ⏳ محتاج باك: تاريخ انتهاء الخصم في الـ API العام (عداد
العروض). Also in "مؤجّل V2 · فرونت soon": عداد العروض (moved into V1 by the 12-14 list).

## Why

The offers design has a countdown; the public API had no discount end date.

## How

Already in place: the backend sends `discountEndsAt` on `BookCardDto` and `BookDetailsDto` when a discount is
running (AlAsmaPro T001, commit 308b174). The frontend `openapi.json` at 3e4c54d has no `discountEndsAt`, and
`offers-countdown` is `soon`.

Steps: `pnpm api:sync` and `pnpm api:types`; show the time left from `discountEndsAt` (nothing when null); flip
`offers-countdown`; unit tests; screens at 390 and 1280.

## Acceptance Criteria

- [ ] The countdown uses the API end date; nothing shows when null.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
