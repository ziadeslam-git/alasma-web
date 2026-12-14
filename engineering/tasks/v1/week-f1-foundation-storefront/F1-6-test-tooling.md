# F1-6 · أدوات الاختبار

Status: Done
Depends on: F1-2
Track: Wave 1 · Claude Code · متوسطة

## Required

**الهدف:** اختبارات وحدة ومكوّنات وe2e وإتاحة من أول يوم.

**بيعتمد على:** F1.2

**اللي هيتنفذ:**

1. Vitest + Testing Library + jsdom + MSW (اختبارات فقط).
2. Playwright بثلاث مقاسات: `mobile-360` و`tablet-768` و`desktop-1280`، وaxe.
3. specs الـ real-API متقفلة بمتغير `E2E_REAL_API` (بتتخطّى افتراضياً: 42 إلى 43 skipped).

## Implemented

- Vitest (jsdom, setup file, 15 s timeout) + Testing Library + MSW; vitest-axe helper.
- Playwright with projects `mobile-360`, `tablet-768`, `desktop-1280`; web servers for `build`+`start` on 3100 and dev on 3101 (`NEXT_DIST_DIR=.next-e2e`); real-API specs gated by `E2E_REAL_API`.
- One example test per kind (unit, component, MSW, e2e).

## Where

- `vitest.config.mts` — vitest config
- `playwright.config.ts` — projects and web servers
- `src/test/setup.ts` — test setup
- `src/test/axe.ts` — axe helper
- `src/mocks/handlers.ts` — MSW handlers
- `src/mocks/server.ts` — MSW server
- `src/test/examples` — example unit/component/MSW tests
- `e2e/examples/home-smoke.spec.ts` — example e2e

## Acceptance

- [x] اختبار مثال لكل نوع بيشتغل — evidence: `src/test/examples/*`, `e2e/examples/home-smoke.spec.ts`

## Notes

- Old name (Notion): F1.6.

Notion record:

**النتيجة:** اتنفذت. تعديلات لاحقة: `testTimeout: 15000` في `vitest.config.mts` (F1.12)، و`URL_UPDATE_TIMEOUT = 15_000` وعدد workers محلياً 3 (T1b). تسريع الاختبارات: `userEvent.setup({ delay: null })` ولصق الحقول اللي مش موضوع الاختبار. اختبارات e2e على 1280 بتفشل أحياناً تحت 6 workers (حمل الجهاز) وبتعدّي بـ `--workers=2`.

## Bugs

None recorded.
