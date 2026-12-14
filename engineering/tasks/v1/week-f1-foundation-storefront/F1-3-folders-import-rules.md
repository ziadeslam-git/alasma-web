# F1-3 · هيكل المجلدات وقواعد الاستيراد

Status: Done
Depends on: F1-2
Track: Wave 1 · Claude Code · صغيرة

## Required

**الهدف:** حدود المديولات تتفرض بالأدوات مش بالاتفاق.

**بيعتمد على:** F1.2

**اللي هيتنفذ:**

1. هيكل `src/app` و`src/modules` و`src/shared`.
2. قاعدة `no-restricted-paths`: المديول يتستورد من `index.ts` بتاعه بس.
3. سكريبت `scripts/check-use-client.mjs` (بيفشل لو ملف بيستخدم hook أو تفاعل من غير `'use client'`).
4. `AGENTS.md` بقواعد الشغل.

## Implemented

- Layering `app → modules → shared`; a module is imported only through its `index.ts` (`import/no-restricted-paths` zones).
- Lint bans: Arabic string literals in code, hex colours, `localStorage`; `react/no-danger` except `cms-html.tsx` and `shared/seo/json-ld.tsx`.
- `scripts/check-use-client.mjs` flags unneeded `use client`.
- `AGENTS.md`: agent task protocol (fixed rules, umbrella tasks).

## Where

- `eslint.config.mjs` — restricted-path zones and bans
- `scripts/check-use-client.mjs` — `use client` check run by `pnpm lint`
- `AGENTS.md` — agent rules
- `src/modules/README.md` — module boundary notes

## Acceptance

- [x] استيراد من ملف داخلي في مديول تاني بيكسر الـ lint — evidence: `import/no-restricted-paths` zones in `eslint.config.mjs`

## Notes

- Old name (Notion): F1.3.

Notion record:

**النتيجة:** اتنفذت. بروتوكول مهام الوكلاء (12 قاعدة) وقسم "Umbrella tasks" اتضافوا بعدها لـ `AGENTS.md`. فحص `use-client` غطّى 174 ملف وقت F1.11d و237 ملف بعد B2.

## Bugs

None recorded.
