# F1-61 · غلاف الكتاب هو البطاقة نفسها: الصورة بحجمها الكامل والشارات والخصم عليها

Status: Done
Depends on: F1-56-57
Track: Wave 8 · Claude Code وZiad · متوسطة

## Required

**الهدف:** بطاقة الكتاب (المتجر والرفوف الصغيرة في الرئيسية) تعرض الغلاف نفسه بحجمه الكامل (نسبة 2:3) هو البطاقة، من غير بلاطة بيضاء وهوامش حواليه، وتتحط عليه الشارات (خصم، جديد، مميز، نفد) وشريط الإجراءات عند hover. غلاف الدار الاحتياطي يملا نفس المساحة. **تنبيه:** ده قرار Ziad ويخالف ملف التصميم (`.sc__top` فيه بلاطة بيضاء وغلاف بعرض 58%)، فالمهمة بتعدّل التصميم عن قصد.

**بيعتمد على:** مهمة 56.

**خارج المهمة:** صفحة تفاصيل الكتاب (قرار Ziad لسه مطلوب: هل المعرض الغامق يفضل؟).

## Implemented

- Image fills a 2:3 frame to the edge (`aspect-ratio: 2 / 3`), badges and actions over it, same-size fallback, hover lifts the frame; applied to store, category, author lists and the home mini card.

## Where

- `src/modules/catalog/components/book-card.module.css` — 2:3 frame
- `src/modules/catalog/components/book-mini-card.module.css` — 2:3 frame
- `src/modules/catalog/components/book-card.tsx` — card

## Acceptance

- [x] لقطات على 360 و768 و1280 و1920 بأغلفة الكتب التجريبية — evidence: Notion status 2026-11-16
- [x] موافقة Ziad، وكل الفحوصات خضرا — evidence: 1009 tests; week closed 2026-11-20

## Notes

- Old name (Notion): مفيش (فحص Ziad اليدوي، مهمة 45، بعد إضافة كتب بأغلفة حقيقية)
- Open decision recorded on 2026-12-07 (review of bugs): a cover gallery on the book page is still Ziad's call (low priority).

Notion record:

**حالة التنفيذ (2026-11-16):** اتنفّذت وبانتظار موافقة Ziad البصرية وكوميت. الصورة بتملا الإطار 2:3 حتى الحافة، الشارات وشريط الإجراءات فوقها، والغلاف الاحتياطي بنفس المساحة، وهوفر برفع الإطار 4px بدل تكبير الصورة. اتطبّق على المتجر وقوائم التصنيف والمؤلف والبطاقة الصغيرة في الرئيسية، وصفحة التفاصيل ما اتلمستش. فحوصات fill جديدة على 360/768/1280/1920. الإثبات: 1009 اختبار، e2e بدون API 359 ناجح/0 فاشل.

## Bugs

None recorded.
