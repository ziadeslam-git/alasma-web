# TXXX · <عنوان التاسك في سطر>

Status: To Do Depends on: <TXXX, AlAsmaPro TXXX, or —>

## What

<المشكلة اللي بنحلها: business case أو bug، في سطر أو اتنين. مفيش حلول هنا.>

## Why

<ليه دخلت دلوقتي. المصدر: `engineering/BRD.md` § <section> و/أو `engineering/TRD.md` § <section>.>

## How

1. Contract: <operation `METHOD /api/v1/route` in `src/shared/lib/api/openapi.json`, or "needs AlAsmaPro TXXX">; `pnpm api:sync`, `pnpm api:types`.
2. Module: `src/modules/<feature>/api/`, `hooks/`, `types.ts`, `index.ts` — mirror `<existing module>`.
3. Components: port `design/<Frame>.dc.html` region <region> into `src/modules/<feature>/components/` (CSS Modules, tokens).
4. Page: `src/app/<group>/<route>/page.tsx` (thin); path in `src/shared/config/routes.ts`; key in `src/shared/config/features.ts` (`live` or `soon`); Arabic in `src/i18n/messages/ar.json`.
5. Tests: <Vitest file next to the code; e2e spec in `e2e/`>.

## Acceptance Criteria

- [ ] <سلوك يتقاس: الصفحة بتعرض ... من الـ API>
- [ ] <حالة خطأ: `code` بيظهر نص عربي من `apiErrors`>
- [ ] Matches the frame at 390 and 1280 (pixel diff), deviations named.
- [ ] Gates green: `pnpm api:check`, `typecheck`, `lint`, `lint:css`, `format:check`, `test`, `build`.

## Blockers

None.

## Open Questions

- Q1: <سؤال>؟ → waiting
- Q2: <سؤال>؟ → <الإجابة> (owner, YYYY-MM-DD) · recorded in `engineering/TRD.md` § <section>

## Bugs

None recorded.
