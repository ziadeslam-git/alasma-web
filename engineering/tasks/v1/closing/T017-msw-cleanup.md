# T017 · تنضيف MSW (C-2)

Status: Done Depends on: — Track: V1 closing · المرحلة C

## Required

From the plan, المرحلة C, row C-2: تنضيف MSW. Why: handlers مش مستخدمة. How: حذف أي handler مالوش endpoint حقيقي.
Location: src/mocks. Validation: pnpm test أخضر.
Current state (0): MSW: `src/mocks/handlers.ts` فيه 4 handlers عامة بس، والباقي جوه الاختبارات. التنضيف صغير.

## Implemented

Nothing to delete: the four global handlers all match real endpoints in `openapi.json`.

## Where

- `src/mocks/handlers.ts` — ping, payment proof, receipt, invoice.

## Acceptance

- [x] No handler without an endpoint — evidence: `src/mocks/handlers.ts` against `openapi.json`.
- [ ] `pnpm test` green — not run in this review.

## Notes

The plan ordered C-2 after the C-1 smoke (T022); nothing here depends on it.

## Bugs

None recorded.
