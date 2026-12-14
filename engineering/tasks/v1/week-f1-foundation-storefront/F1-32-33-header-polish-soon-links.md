# F1-32-33 · تصقيل الهيدر والروابط الخاملة

Status: Done
Depends on: —
Track: Wave 7 · Codex · كبيرة

## Required

**الهدف:** هيدر مظبوط وروابط الصفحات اللي ما اتبنتش بتبقى خاملة.

**اللي هيتنفذ:**

1. الهيدر: اللوجو 42px (34px موبايل)، ارتفاع أدنى 68px (60px موبايل)، الأزرار `nowrap`، بادج «قريباً» مضمّن.
2. `FeatureLink` (مكوّن جديد): رابط لو الميزة live، وspan خامل بتسمية لو soon. اتطبق على الهيدر والفوتر وتنقل الموبايل وروابط الشروط والأقسام والمؤلفين وbreadcrumbs.
3. `CategoryNav` بقى يفلتر الكتالوج (`/books?category=`) بدل صفحات التفاصيل، وشرايح الأقسام في الرئيسية بتلف بدل التمرير.
4. أعلام `catalog-authors` و`catalog-categories` و`static-pages` اتحوّلت لـ soon (وبقت live بعدين مع B1).

**خارج المهمة:** بناء الصفحات.

## Implemented

- Header sizing (logo, min height, `nowrap`, inline Soon badge).
- `FeatureLink`: a link when the feature is live, an inert labelled span when soon; used in header, footer, mobile nav, terms links, categories, authors, breadcrumbs.
- `CategoryNav` filters the store (`/books?category=`); home category chips wrap.

## Where

- `src/shared/ui/soon/feature-link.tsx` — FeatureLink
- `src/shared/layout/site-header/site-header.tsx` — header
- `src/shared/layout/site-header/header-link.tsx` — header link (+ test)
- `src/modules/catalog/components/category-nav.tsx` — category filter links
- `e2e/header-dev.spec.ts` — header e2e

## Acceptance

- [x] الاختبارات وaxe وe2e، ومراجعة بصرية على 360 و768 و1280 — evidence: `header-link.test.tsx`, `site-header.test.tsx`, `e2e/header-dev.spec.ts`; Ziad checked the header

## Notes

- Old name (Notion): UI1 وSOON-LINKS.
- Merged card: old codes UI1 and SOON-LINKS → F1-32-33.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `3e630a4`، 29 ملف، اتعمل push). الجولة الأولى: 12 فشل e2e في 4 أنماط (selector القائمة يطابق زر الإغلاق، وaxe `scrollable-region-focusable` في شرايح الأقسام، واختبارات روابط الأقسام القديمة)، واتصلحوا. التحقق: 505 اختبار وحدة ✅، build ✅، e2e 132 ✅ و43 skipped و2 ❌ على 1280 (حمل جهاز: 6 من 6 نجحوا بـ `--workers=2`). Ziad فحص الهيدر بعينه: مظبوط.

## Bugs

None recorded.
