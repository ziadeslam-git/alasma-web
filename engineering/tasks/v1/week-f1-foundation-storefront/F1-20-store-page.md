# F1-20 · المتجر

Status: Done
Depends on: F1-16
Track: Wave 6 · Antigravity (Claude Sonnet 5.5) · كبيرة

## Required

**الهدف:** صفحة المتجر بالفلاتر والترتيب والترقيم.

**بيعتمد على:** F1.11b

**اللي هيتنفذ:**

1. `/books` (`src/app/(site)/books/page.tsx`) و`CatalogView` و`getCatalogData`: `GET /books` (كاش 60 ثانية) و`/categories` و`/authors/options` و`/publishers` (300 ثانية) بـ `Promise.allSettled`؛ فشل خيارات الفلاتر = قوائم فاضية.
2. 400 من `/books` = حالة "فلتر غير صالح" برابط إعادة ضبط، وشبكة أو 5xx = حالة خطأ برابط إعادة المحاولة.
3. حالات: تحميل وفاضي وفاضي بفلاتر وغير صالح وخطأ. شريط جانبي فوق 1000px وDrawer تحته.
4. مزامنة الـ OpenAPI (commit منفصل) لـ `AuthorOptionDto`.
5. `/dev/books` للمعاينة (404 في الإنتاج).

**خارج المهمة:** صفحة الكتاب والأقسام.

## Implemented

- `/books`: parses URL, redirects out-of-range pages (`getOutOfRangeHref`), shows `SearchTabs` when `q` is set; `loading.tsx` skeleton.
- `getCatalogData`: `GET /books` (revalidate 60), categories, author options, publishers (300).

## Where

- `src/app/(site)/books/(list)/page.tsx` — store route (+ test)
- `src/app/(site)/books/(list)/loading.tsx` — skeleton
- `src/modules/catalog/api/get-catalog-data.ts` — data (+ test)
- `src/modules/catalog/components/catalog-view.tsx` — view (+ test)
- `src/app/(dev)/dev/catalog/page.tsx` — preview
- `e2e/books.spec.ts` — e2e
- `e2e/catalog-dev.spec.ts` — e2e

## Acceptance

- [x] الاختبارات وaxe وe2e، وspec الـ auth الحقيقي — evidence: `catalog-view.test.tsx`, `e2e/books.spec.ts`, `e2e/auth-real-api.spec.ts`

## Notes

- Old name (Notion): F1.13a.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commits `228ccc9` للمزامنة و`7562f63` للكتالوج، 62 ملف و436 اختبار، e2e الكامل 99 ✅ و42 skipped وصفر فشل، spec الـ auth الحقيقي 7 من 7). الـ build بيعرض `ƒ /books` (ديناميكي).

## Bugs

None recorded.
