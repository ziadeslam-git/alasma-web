# F3-52 · تصحيح قايمة الموبايل في الداشبورد

Status: Done Depends on: F3-8 Track: ➕ متابعات بعد J

## Required

«إضافة/تعديل كتاب» و«صفحة مؤلف» و«طرق الدفع» بقت روابط شغالة بدل «قريباً».

## Implemented

- «إضافة/تعديل كتاب» و«صفحة مؤلف» و«طرق الدفع» روابط في مجموعات شيت الموبايل.

## Where

- `src/modules/admin-shell/nav/sheet-groups.ts` · `nav-config.ts`
- `src/modules/admin-shell/nav/sheet-groups.test.ts` — الاختبارات

## Acceptance

- [x] الروابط شغالة بدل «قريباً» — evidence: `sheet-groups.test.ts`

## Notes

النتيجة (2026-12-07): format وtypecheck وlint وlint:css وapi:check نجحوا، و2240 من 2240 اختبار نجح، وصور 390 و1280 اتقارنت بالفريم (build وe2e ما اتشغلوش وقتها، واتشغلوا بعدين). اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
