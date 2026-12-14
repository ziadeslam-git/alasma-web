# F1-81 · إصلاحات صغيرة: اشترِ الآن وfavicon وصور المؤلفين وbreadcrumb وعناوين الـauth

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** زر «اشترِ الآن» ما يبقاش معطّل وظاهر فعّال (يتخفّي لحد Week 2)، favicon وأيقونة التطبيق، شريط صور المؤلفين 1280، target-size لروابط breadcrumb القسم، وعناوين صفحات الـauth.

## Implemented

- `buy-now` feature key; `favicon.ico` and `icon.svg`; author photos fill their frame; category breadcrumb link target size; one title per auth page.

## Where

- `src/shared/config/features.ts` — `buy-now`
- `src/modules/catalog/components/purchase-controls.tsx` — buy-now gate
- `src/app/favicon.ico` — favicon
- `src/app/icon.svg` — app icon
- `src/modules/authors/components/author-avatar.tsx` — avatar
- `e2e/breadcrumb-target-size.spec.ts` — 24px target check
- `e2e/titles.spec.ts` — titles

## Acceptance

- [x] No gate recorded; result 2026-11-18 (1056 unit, 441 e2e) — evidence: Notion result; `e2e/breadcrumb-target-size.spec.ts`, `e2e/titles.spec.ts`

## Notes

- The one real-API failure in this run opened F1-82.

Notion record:

**النتيجة (2026-11-18):** اتنفّذت (بانتظار كوميت Ziad). «اشترِ الآن»: مفتاح جديد `buy-now` بحالة soon مع `whenSoon="hide"` (`checkout-flow` ما اتلمسش لأن اختبار flags الباك إند متوقّع live). favicon: `favicon.ico` (16/32/48) و`icon.svg` من لوجو الدار الموجود. صور المؤلفين بتملا إطارها على 360/768/1280 (إطار 180px + object-fit cover، الكارت 248px من غير تغيير). breadcrumb القسم: ارتفاع الرابط 20.8 إلى 28.8px مع نفس ارتفاع الصف، وaxe target-size نضيف على صفحة قسم حقيقية. عناوين الـauth الخمسة (تسجيل الدخول · إنشاء حساب جديد · تأكيد البريد الإلكتروني · استعادة كلمة المرور · تعيين كلمة مرور جديدة) والاسم مرة واحدة. Gates: 1056 unit، e2e بدون API 441/0 فشل، بالـAPI الحقيقي 512 نجح و1 فشل (`real-checks B1` على `/books?sort=price_asc&page=1` 1280 فيه h1 اتنين مرة واحدة، 3 إعادات نجحت، من غير baseline) → اتفتحت مهمة 82. ناقص: لقطات قبل/بعد لبندي «اشترِ الآن» وfavicon.

## Bugs

None recorded.
