# F3-43 · تنقل الناشرين والمؤلفين في الأدمن ونص الحالة الفاضية

Status: Done Depends on: F3-17 Track: ➕ متابعات بعد J

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** الناشرين يبقوا في نفس قسم المؤلفين، والقايمة الفاضية تقول إن مفيش بيانات لسه بدل «مفيش نتائج».

## Implemented

- الناشرين في قسم «العملاء والمؤلفون» في `nav-config.ts` وفي قايمة الموبايل.
- نص فاضي خاص (`empty` و`emptyHint`) في صفحتي المؤلفين والناشرين.

## Where

- `src/modules/admin-shell/nav/nav-config.ts`
- `src/modules/admin-taxonomy/components/authors-page.tsx` · `publishers-page.tsx`
- `e2e/admin-taxonomy.spec.ts` — e2e

## Acceptance

- [x] الناشرين في نفس قسم المؤلفين والنص الفاضي — evidence: `nav-config.ts`, `authors-page.tsx`

## Notes

**النتيجة (2026-12-07):** الناشرين اتنقلوا من «الكتب» لـ«العملاء والمؤلفون» واتضافوا في قايمة الموبايل. تبويبات العملاء والمؤلفين والناشرين بقت واحدة وكلها شغالة. نص فاضي خاص للمؤلفين والناشرين، والبحث من غير نتايج زي ما هو. البوابات والبناء نجحوا، e2e 51 نجح و3 متخطي (حسب حجم الشاشة)، لقطات 390 و1280 اتشافت. اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
