# F1-25 · الأقسام وفهرس الأقسام

Status: Done
Depends on: F1-24
Track: Wave 6 · Codex (B1 وB1-fix) · متوسطة

## Required

**الهدف:** تصفح الأقسام.

**بيعتمد على:** F1.15a

**اللي هيتنفذ:**

1. `/categories/[slug]`: نفس `CatalogView` بقسم ثابت من الـ path (بيتغلّب على `?category=`)، مجموعة فلتر القسم وشارته بتختفي، والأقسام الفرعية (`children`) روابط، والـ breadcrumb من الـ API. التفاصيل من غير `description`.
2. فهرس `/categories` (B1-fix): `GET /categories` كبلاطات بصورة الـ `imageUrl` لو موجودة (SafeImage)، ISR 300 ووسم `categories`، وحالات فاضي وخطأ. مفتاح `catalog-categories-index` بقى live.
3. `/dev/category` و`/dev/categories`.

## Implemented

- `/categories` (revalidate 300) and `/categories/[slug]`; `getCategory` (slug cap 200, tag `categories`, 400 and 404 handled apart), `getCategoryTree` (`ok | error`); `CategoriesView`.

## Where

- `src/app/(site)/categories/page.tsx` — index
- `src/app/(site)/categories/[slug]/page.tsx` — category page (+ test)
- `src/modules/catalog/api/get-category.ts` — data (+ test)
- `src/modules/catalog/api/get-category-tree.ts` — tree (+ test)
- `src/modules/catalog/components/categories-view.tsx` — view (+ test)
- `e2e/category.spec.ts` — e2e
- `e2e/categories-index-dev.spec.ts` — e2e

## Acceptance

- [x] الاختبارات (منها 400 و404 منفصلين لصفحة القسم) وaxe وe2e — evidence: `src/app/(site)/categories/[slug]/page.test.tsx`, `get-category.test.ts`, `e2e/category.spec.ts`

## Notes

- Old name (Notion): F1.15b.

Notion record:

**النتيجة:** اتنفذت. الـ build: `○ /categories` بـ Revalidate 5m و`ƒ /categories/[slug]`. عينة العقد: شجرة 5 أقسام.

## Bugs

None recorded.
