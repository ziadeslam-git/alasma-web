# F3-50 · مطابقة صفحة نتائج البحث مع الفريم

Status: Done Depends on: — Track: ➕ متابعات بعد J

## Required

صفحة نتائج البحث `/books?q=` تطابق فريم Search وSearchEmpty (العنوان من كارت Notion؛ الكارت فيه النتيجة بس).

## Implemented

- `/books?q=` في `CatalogView`: عنوان وسطر مطابقة وشبكة، و`SearchEmptyCard` لما مفيش نتائج.

## Where

- `src/modules/catalog/components/catalog-view.tsx` · `search-empty-card.tsx`
- `src/modules/catalog/components/catalog-view.test.tsx` — الاختبارات
- `e2e/search.spec.ts` · `e2e/search-dev.spec.ts` — e2e

## Acceptance

- [x] الصفحة على الفريم — evidence: `catalog-view.test.tsx`, `e2e/search.spec.ts`

## Notes

**النتيجة (2026-12-08):** `/books?q=` بقت على فريم Search وSearchEmpty (العنوان، سطر المطابقة، شبكة 3 أعمدة بكروت الفريم، كارت «مفيش نتائج»).

- الفحوص: typecheck / lint / lint:css / format:check / api:check ✅، build ✅، unit ‏2259/2259 ✅، Playwright ‏193 نجح و176 skipped و0 فشل. real-API e2e لم يُشغّل.
- الفريم مفيهوش بانر ولا أغلفة متراكبة.
- فروق عن الفريم بسبب الـ API: البحث بالعنوان/المؤلف/القسم فقط، مفيش كلمات مقترحة ولا عدّادات تبويبات أو فلاتر ولا ترتيب بالأكثر مبيعاً ولا «عرض» لكل صفحة.
- اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
