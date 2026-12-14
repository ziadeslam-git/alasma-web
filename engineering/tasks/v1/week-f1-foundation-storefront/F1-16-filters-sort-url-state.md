# F1-16 · الفلاتر والترتيب (الـ URL هو الحالة)

Status: Done
Depends on: F1-15
Track: Wave 5 · Antigravity (Claude Sonnet 5.5) · كبيرة

## Required

**الهدف:** فلترة المتجر بالـ URL.

**بيعتمد على:** F1.11a

**اللي هيتنفذ:**

1. `parseCatalogParams` و`buildCatalogHref` و`toApiQuery` (src/modules/catalog/url).
2. FilterPanel (القسم والمؤلف والناشر والسعر والمتاح والخصم) وActiveFilterChips وSortSelect (الأحدث والسعر تصاعدي وتنازلي والعنوان) وCategoryNav. غير المدعوم Soon.
3. المؤلف والناشر اختيار واحد (الـ API بيقبل قيمة واحدة).

## Implemented

- URL is the state: `parseCatalogParams`, `buildCatalogHref` (+ `withFilter...` helpers; filter change resets page), `toApiQuery` (page size cap 48), `getOutOfRangeHref`.
- Sorts `newest`, `oldest`, `bestseller`, `price_asc`, `price_desc`, `title`.
- Components: `FilterPanel`, `ActiveFilterChips`, `SortSelect`, `CategoryNav`, `PriceRangeFilter`, `SoonFilterGroups`.

## Where

- `src/modules/catalog/url/catalog-params.ts` — parsing and caps (+ test)
- `src/modules/catalog/url/catalog-href.ts` — href building (+ test)
- `src/modules/catalog/url/catalog-api-query.ts` — URL → API query
- `src/modules/catalog/url/page-range.ts` — out-of-range redirect (+ test)
- `src/modules/catalog/components/filter-panel.tsx` — filters (+ test)
- `src/modules/catalog/components/active-filter-chips.tsx` — chips (+ test)
- `src/modules/catalog/components/sort-select.tsx` — sort (+ test)
- `src/modules/catalog/components/category-nav.tsx` — category tree (+ test)
- `src/modules/catalog/components/price-range-filter.tsx` — price range
- `src/modules/catalog/components/soon-filter-groups.tsx` — Soon filters
- `src/app/(dev)/dev/catalog-filters/page.tsx` — preview
- `e2e/catalog-filters-dev.spec.ts` — filters e2e

## Acceptance

- [x] اختبارات الـ URL (مئات الحالات) وسلوك الفلاتر وaxe — evidence: `catalog-params.test.ts`, `catalog-href.test.ts`, `filter-panel.test.tsx`

## Notes

- Old name (Notion): F1.11b.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `97db9a7`، رسالته placeholder: تجميلي، قرار تعديلها لـ Ziad).

## Bugs

None recorded.
