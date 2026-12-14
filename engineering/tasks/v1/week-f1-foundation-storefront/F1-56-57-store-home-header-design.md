# F1-56-57 · المتجر وبطاقة الكتاب، ثم الرئيسية والهيدر والفوتر وصندوق البحث: مطابقة التصميم

Status: Done
Depends on: F1-55
Track: Wave 8 · Claude Code وZiad · كبيرة

## Required

**ليه مدموجتين:** قرار Ziad (2026-11-16) لتسريع إقفال الأسبوع 1. Claude Code بيشتغل على أعلى جهد، وبيسلّم الجزأين على التوالي مع قوائم ملفات منفصلة لكل مهمة عشان Ziad يعمل كوميتين.

**الهدف:**

1. **مهمة 56:** صفحة `/books` وبطاقة الكتاب (الغلاف والشارات والسعر والأزرار) مطابقة لـ `design\Store.dc.html`، من غير بيانات مخترعة، وحالة الغلاف الفاضي مفهومة.
2. **مهمة 57:** الرئيسية (`Main.dc.html`) والهيدر والفوتر وحوار البحث (`SearchBox.dc.html`، فيه زر «عرض كل النتائج» ظاهر بشكل المتصفح الافتراضي)، وتقليل ازدحام شارات «قريباً» في الهيدر.

**بيعتمد على:** مهمة 55 (متكومتة).

**خارج المهمة:** أي بيانات مش راجعة من الـ API (تفضل «قريباً»)، ومسار الشراء والسلة (الأسبوع 2).

## Implemented

- Part A (56): cover fills the frame, designed fallback cover, floating actions on hover/focus, «مميز» label.
- Part B (57): one-line header, mobile search button, search overlay behaviour (row click, arrows + Enter, «عرض الكل»), dead campaigns code removed.

## Where

- `src/modules/catalog/components/book-card.tsx` — card
- `src/shared/ui/book-cover/book-cover.tsx` — fallback cover
- `src/shared/layout/site-header/site-header.tsx` — header
- `src/modules/search/components/search-overlay.tsx` — overlay (+ test)
- `src/shared/layout/site-footer/site-footer.tsx` — footer

## Acceptance

- [x] مطابقة على 360 و768 و1280 و1920 لكل جزء — evidence: Notion status 2026-11-16
- [x] فحوصات الجودة خضرا — evidence: 1006 tests, full real-API e2e 0 failed
- [x] موافقة Ziad على كل جزء — evidence: Notion status 2026-11-16

## Notes

- Merged card: tasks 56 and 57 in one commit.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**حالة التنفيذ (2026-11-16):** الجزآن اتنفذوا واتعمللهم كوميت واحد `d1ba46d` (30 ملف) بعد تحقق نهائي نظيف (1006 اختبار، e2e كامل بالـ API: 0 فاشل، axe نظيف على 4 مقاسات) وموافقة Ziad. اتضاف اختبارات سلوك البحث (نقر صف، أسهم+Enter، «عرض الكل»، زر الموبايل)، واتشال كود campaigns الميت. [قديم: الحالة قبل التحقق:] بانتظار: تحقق نهائي شامل (آخر إصلاح ما اتعملش بعده تشغيل كامل لـ pnpm test وe2e) + فحص بصري لـ 768 و1920 + موافقة Ziad. **الجزء أ (56):** الغلاف بقى يملا الإطار، غلاف احتياطي مصمم لو الصورة فشلت، شريط الإجراءات بقى عائم عند hover/focus، ومسمّى «مميز» بدل «الأكثر مبيعاً» (الـ API فيه علم featured بس). **الجزء ب (57):** هيدر بسطر واحد (شارات «قريباً» كعلامات صغيرة، واتشال الجرس ومبدّل الإنجليزية من العرض)، زر بحث للموبايل، حوار بحث بزر «عرض كل النتائج» مطابق، رفوف الرئيسية بخمس بطاقات صغيرة جديدة `book-mini-card`، فوتر بأربع أعمدة، وإزالة قسم «campaigns» غير الموجود في التصميم، وإصلاح مخالفة axe قديمة (رابط داخل option). **فجوات الباك إند:** مفيش علم bestseller ولا تقييم لكل كتاب، ولا أعداد للتصنيفات/الفلاتر، ولا فلاتر لغة أو نوع غلاف، واقتراحات البحث بترجّع العنوان والـ slug والغلاف بس (من غير مؤلف أو سعر)، ولا endpoint للنشرة البريدية، ولا كتاب الشهر/اختيار المحرر/الأكثر رواجاً/اختيارات الفريق.

## Bugs

None recorded.
