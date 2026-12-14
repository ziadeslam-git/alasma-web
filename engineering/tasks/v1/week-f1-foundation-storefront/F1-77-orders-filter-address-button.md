# F1-77 · الطلبات والعناوين: فلتر الحالة وزر إضافة عنوان

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** من جولة 45/54: (A11) فلتر حالة الطلبات في `/account/orders` صف روابط مش متصممة من غير حالة نشطة، (A12) زر «إضافة عنوان» في `/account/addresses` زر متصفح افتراضي ملزوق في العنوان على 360.

**بيعتمد على:** إقفال أسبوع 1.

## Implemented

- Orders status filter as a `nav` of links with `aria-current="page"` and an active style; «إضافة عنوان» uses a styled `.add` button.

## Where

- `src/modules/orders/components/orders-list.tsx` — status tabs
- `src/modules/orders/components/orders-list.module.css` — tab and active styles
- `src/modules/addresses/components/addresses-view.tsx` — add button
- `src/modules/addresses/components/addresses.module.css` — `.add` styles
- `src/modules/orders/components/orders-restyle.test.tsx` — restyle tests

## Acceptance

- [x] أزرار وفلتر بتصميم الموقع مع حالة نشطة، على 360/768/1280 — evidence: code at HEAD (tabs with `aria-current`, styled add button)
- [ ] موافقة Ziad — not recorded

## Notes

- Card stayed 🔵 in Week 1 (planned for Week 2) with no result written. Status here follows the code.

Notion record:

**النتيجة:** (بتتكتب بعد التنفيذ)

## Bugs

- 2026-12-07 · البطاقة اتنست (زرقا) وفلتر حالة الطلبات وزر إضافة عنوان ما اتراجعوش → cause: البطاقة ما اتقفلتش بعد نقلها من الأسبوع 1 → fix: غالباً اتغطت في ريستايل F2 (تخمين في مراجعة الأعطال)؛ الكود فيه التبويبات بـ `aria-current` وزر `.add` متصمم (`src/modules/orders/components/orders-list.tsx`، `src/modules/addresses/components/addresses-view.tsx`) · status: Fixed in code, visual review by Ziad pending
