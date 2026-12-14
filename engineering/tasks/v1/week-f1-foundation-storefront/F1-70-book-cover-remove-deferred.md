# F1-70 · صفحة تفاصيل الكتاب: الغلاف بحجم الكارت وإزالة الأزرار المؤجلة

Status: Done
Depends on: F1-61
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** (1) الغلاف في صفحة الكتاب لسه مربع أخضر فاتح جوّه بلاطة خضراء غامقة (الإطار تقريباً 528×553 والغلاف جواه 284×427). نعمله زي كارت الكتاب بعد مهمة 61: الصورة بحجمها الطبيعي 2:3 بتملا الإطار للحافة. (2) صفحة التفاصيل فيها عناصر باهتة عليها «قريباً»: زر القلب جنب «أضف للسلة»، «مشاركة» و«تصفح عينة» تحت الغلاف، وصفّين «قراءة عينة PDF» و«نسخ الرابط المختصر» تحت «خيارات إضافية». الباك مسلّمهاش، فنشيلها من الصفحة بدل ما نعرضها باهتة. القرار: Ziad طلب نفس شكل الكارت للصفحة، وده خروج مقصود عن التصميم مثل 61.

**بيعتمد على:** مهمة 61.

## Implemented

- Cover in a 2:3 frame with a 420px max width; heart, share, sample, PDF, copy link and report-error removed; empty extra-options section removed.

## Where

- `src/modules/catalog/components/book-details-cover.tsx` — cover (+ test)
- `src/modules/catalog/components/book-details-view.module.css` — 420px cap
- `src/modules/catalog/components/book-details-view.tsx` — actions

## Acceptance

- [x] الغلاف يملا إطاره من غير تحجيم داخلي وعلى 360/768/1280/1920 — evidence: Notion result 2026-11-16
- [x] مفيش عنصر «قريباً» في الصفحة — evidence: true at the time; see Notes for HEAD
- [x] زر الإضافة للسلة والشراء الآن شغالين، واختبارات الصفحة خضرا، وموافقة Ziad — evidence: `book-details-view.test.tsx`; week closed 2026-11-20

## Notes

- Changed later: at HEAD `book-details-view.tsx` shows the sample-PDF and short-link actions dimmed with an inline Soon badge; extra options use hide.

Notion record:

**النتيجة (2026-11-16):** اتنفّذت بانتظار موافقة Ziad البصرية وكوميت. الغلاف إطار 2:3 بيملاه للحافة (بنفس أسلوب الكارت)، الـradius والظل على الإطار، والغلاف الاحتياطي بنفس الإطار. قرار الوكيل: سقف عرض 420px (بدونه كان هيبقى حوالي 528×792 على 1280)، وأنا وافقت عليه ومحتاج Ziad يشوفه. اتشالت: قلب المفضلة، مشاركة، تصفح عينة، قراءة عينة PDF، نسخ الرابط، و«الإبلاغ عن خطأ» (معطّل بدون handler)، وقسم «خيارات إضافية» اتشال لأنه فضي، وجدول المواصفات بقى بعرض كامل. الإضافة للسلة والشراء الآن مش متغيّرين (الضيف بيتحوّل لصفحة الدخول).

## Bugs

None recorded.
