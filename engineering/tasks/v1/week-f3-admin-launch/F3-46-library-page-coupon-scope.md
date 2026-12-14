# F3-46 · صفحة مكتبة الأسمى

Status: Done Depends on: — Track: ➕ متابعات بعد J

## Required

صفحة `/library` (كتب الدار بس) ورابطها في النافبار والـ sitemap، وكارت الفعالية في الرئيسية بيفتح صفحتها.

## Implemented

- `/library`: `CatalogView` بـ `getCatalogData(params, { scope: 'library' })` (الناشر من الـ URL بيتجاهل)، ورابط «مكتبة الأسمى» في الهيدر (`catalog-library`) والـ sitemap.
- نطاق الكوبون: `scope` (`Store` افتراضي أو Library) في `coupon-form.ts`، وتوضيح في السلة لكوبون Library (`cart-view.tsx`).

## Where

- `src/app/(site)/library/page.tsx` · `page.test.tsx`
- `src/shared/layout/site-header/site-header.tsx`
- `src/modules/seo-site/sitemap.ts`
- `src/modules/admin-pricing/lib/coupon-form.ts` · `components/coupon-form.tsx`
- `src/modules/cart/components/cart-view.tsx`

## Acceptance

- [x] صفحة المكتبة ورابطها والـ sitemap — evidence: `library/page.test.tsx`, `sitemap.ts`
- [x] نطاق الكوبون في الفورم والسلة — evidence: `coupon-form.ts`, `admin-pricing.test.tsx`

## Notes

الجزء العام بس (الكارت). commits Notion (1d38603 و9009902) مش موجودة في الريبو المضغوط.

النتيجة (2026-12-08): اتعمل لها commit. e2e: 966 نجح، 1 فشل (تباين ألوان في /dev/home على 768، ونجح لما اتعاد لوحده)، 443 متخطي. السكرينات 390 و1280 سليمة. الـ commits: المكتبة 1d38603 وتصليح ضغطة كارت الفعالية 9009902. نطاق الكوبون (2026-12-08): اختيار المتجر أو مكتبة الأسمى في فورم الكوبون وعرضه تحت الكود في القايمة، وتوضيح ورسالة خطأ في السلة. 2261 اختبار نجح، e2e: 967 نجح و443 متخطي، السكرينات 390 و1280 سليمة. مستني commit من Ziad.

## Bugs

None recorded.
