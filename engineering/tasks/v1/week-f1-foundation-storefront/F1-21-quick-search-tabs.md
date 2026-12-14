# F1-21 · البحث السريع وتبويبات البحث

Status: Done
Depends on: F1-20
Track: Wave 6 · Codex (B1، الحزمة D) · متوسطة

## Required

**الهدف:** بحث بالاقتراحات بدون صفحة بحث منفصلة (قرار 15).

**بيعتمد على:** F1.13a

**اللي هيتنفذ:**

1. `src/modules/search`: Overlay باقتراحات مؤجّلة (debounce) من `GET /search/suggest` عبر عميل المتصفح، واختيار بلوحة المفاتيح (أسهم وEnter وEsc ورجوع الفوكس).
2. نموذج GET في الهيدر كبديل من غير JavaScript.
3. تبويبات نتائج البحث على `/books?q=`: الكتب شغّالة، المؤلفون والأحداث Soon.
4. `/dev/search` للمعاينة.

**خارج المهمة:** نتائج المؤلفين والأحداث.

## Implemented

- `getSuggestions` → `GET /api/v1/search/suggest` (max 8); `SearchOverlay` (300 ms debounce, arrows, Enter, Esc); `SearchTabs` (authors/events tabs via `useIsFeatureLive`).

## Where

- `src/modules/search/api/get-suggestions.ts` — suggest call (+ tests, MSW)
- `src/modules/search/components/search-overlay.tsx` — overlay (+ test)
- `src/modules/search/components/search-tabs.tsx` — tabs (+ test)
- `src/app/(dev)/dev/search/page.tsx` — preview
- `e2e/search.spec.ts` — e2e
- `e2e/search-dev.spec.ts` — e2e

## Acceptance

- [x] اختبارات API والمكوّنات والـ e2e وaxe — evidence: `get-suggestions-msw.test.ts`, `search-overlay.test.tsx`, `e2e/search.spec.ts`

## Notes

- Old name (Notion): F1.13b.

Notion record:

**النتيجة:** اتنفذت. في B1-fix اتصلحت صفحة المعاينة: كان فيها 5 نماذج `role="search"` من غير أسماء مميزة (axe `landmark-unique`) فاتضاف اسم مميز لكل واحد (المعاينة بس، الهيدر الحقيقي فيه نموذج واحد). معروف: الإنتاج محتاج rewrite لـ `/api/v1`. **مطلوب يدوياً:** فحص استعادة الفوكس ولوحة المفاتيح في المتصفح. الـ suite الكامل بعد B2 وT-contract 734 من 734 ✅.

## Bugs

None recorded.
