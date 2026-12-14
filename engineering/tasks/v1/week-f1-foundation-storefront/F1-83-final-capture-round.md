# F1-83 · جولة التصوير النهائية لقفل الأسبوع الأول

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** تصوير كل صفحات العميل (ضيف ومسجّل، loaded/empty/error) على 360/768/1280 بعد كل التعديلات، وتجميعها في لوحات للمراجعة، وتحديث سطر أوزان الخط في `AGENTS.md`.

## Implemented

- Capture round only; repo change: `AGENTS.md` Plex weights line set to 400/500/600/700.

## Where

- `AGENTS.md` — font weights rule
- `e2e/walkthrough-capture.spec.ts` — capture spec

## Acceptance

- [x] كل الصفحات موجودة بالمقاسات الثلاثة — evidence: Notion result 2026-11-19 (249 captures, outside the repo)
- [x] قايمة عيوب مرئية من الوكيل — evidence: Notion result → F1-84
- [x] موافقة Ziad على اللقطات — evidence: week closed 2026-11-20

## Notes

Notion record:

**النتيجة (2026-11-19):** اتنفّذت (بانتظار كوميت Ziad). 83 حالة صفحة × ثلاث مقاسات (249 لقطة) على `next dev` مع الـAPI المعزول، و83 لوحة contact sheet في `E:\captures\task83\sheets`. الوكيل فتح 25 لوحة وأنا فتحت 6 إضافية (دخول، أقسام، قسم فرعي، مؤلف، درج الضيف، صفحة CMS). عيوب جديدة: درج الموبايل للمسجّل مفيهاش تسجيل خروج (وظيفي)، درج الضيف فيه «حسابي»، الإيميل بيكسر من منتصف الكلمة على 360/768، وومضة skeleton على `/login` للمسجّل قبل الـredirect، وأيقونة جرس جنب «اطلب الآن» في الكمية المحدودة → مهمة 84. متابَعة مسبقاً: السلة غير المستايلة (63)، فلاتر الطلبات وزر العنوان (77). لحظة: صفحات CMS بتعرض نص المحتوى المؤقّت لحد ما المحتوى يتكتب من لوحة التحكم (Week 3). gates: 1057 unit، e2e بدون API 438/0 فشل، بالـAPI الحقيقي 513/0 فشل. `AGENTS.md`: سطر أوزان Plex اتحدّث لـ400/500/600/700.

## Bugs

None recorded.
