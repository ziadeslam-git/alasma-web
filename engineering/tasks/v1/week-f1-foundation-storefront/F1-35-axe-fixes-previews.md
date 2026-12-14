# F1-35 · إصلاح فشل axe في المعاينات والفهرس

Status: Done
Depends on: —
Track: Wave 7 · Codex · متوسطة

## Required

**الهدف:** إغلاق 6 فشلات e2e من B1 وتغطية ثغرات صغيرة.

**اللي هيتنفذ:**

1. `/dev/authors` (`<main>` ناقص) و`/dev/search` (5 نماذج بحث من غير أسماء مميزة): إصلاح المعاينات بس.
2. عرض نص CMS (قاعدة "من غير `<`")، وفهرس `/categories` (F1.15b).
3. اختبارات 400 و404 لصفحة القسم، وتغطية حالات `/dev/category`.

## Implemented

- Preview pages fixed (`/dev/authors` got its `main`, `/dev/search` forms got distinct names); `/categories` index; CMS plain-text rendering; 400 and 404 tests for the category page.

## Where

- `src/app/(dev)/dev/authors/page.tsx` — preview
- `src/app/(dev)/dev/search/page.tsx` — preview
- `src/app/(site)/categories/page.tsx` — index
- `src/app/(site)/categories/[slug]/page.test.tsx` — 400/404 tests
- `src/app/(dev)/dev/category/page.tsx` — category preview

## Acceptance

- [x] الـ 6 فشلات تعدّي، والاختبارات تخضر — evidence: Notion result; `e2e/authors-dev.spec.ts`, `e2e/search-dev.spec.ts`

## Notes

- Old name (Notion): B1-fix.

Notion record:

**النتيجة:** اتنفذت واتعملها commit مع B1. الجولة الأولى: e2e 158 ✅ و43 skipped و6 ❌ (كلها axe على صفحات المعاينة).

## Bugs

None recorded.
