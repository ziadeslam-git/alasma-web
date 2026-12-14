# F1-11 · شاشة البداية وصفحتا «غير موجود» و«خطأ»

Status: Done
Depends on: F1-10
Track: Wave 3 · Codex · صغيرة

## Required

**الهدف:** الحالات العامة.

**بيعتمد على:** F1.8a

**اللي هيتنفذ:** SplashOverlay، `not-found.tsx` (404 عربي RTL بروابط رجوع)، `error.tsx` (500 من غير تسريب رسالة الخطأ، بيعرض digest) (مفيش Board لصفحة 500).

## Implemented

- Splash overlay; root `not-found.tsx`, `error.tsx`, `global-error.tsx` on shared status-page content (error digest shown in `<bdi>`).

## Where

- `src/shared/layout/splash-overlay` — splash + test
- `src/app/not-found.tsx` — 404 (+ test)
- `src/app/error.tsx` — error boundary (+ test)
- `src/app/global-error.tsx` — global error (+ test)
- `src/shared/layout/status-pages` — error and not-found content

## Acceptance

- [x] اختبارات وحدة وaxe — evidence: `src/app/not-found.test.tsx`, `src/app/error.test.tsx`, `src/app/global-error.test.tsx`, `splash-overlay.test.tsx`

## Notes

- Old name (Notion): F1.8b.

Notion record:

**النتيجة:** اتنفذت. في T0c بقى عنوان `not-found` عنصر h1 مرئي.

## Bugs

None recorded.
