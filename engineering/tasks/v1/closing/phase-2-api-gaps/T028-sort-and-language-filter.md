# T028 · ترتيب الأكثر مبيعاً والأقدم وفلتر اللغة (FE-5 من تسليم 12-13)

Status: Done Depends on: — Track: V1 closing · FE-5 (2026-12-13)

## Required

From the plan "📌 تصحيحات خريطة الإطلاق (2026-12-13)": ترتيب الأكثر مبيعاً والأقدم (`sort=bestseller|oldest`)، فلتر
اللغة (`language`) مكتوبين «قريباً» والـ endpoint موجود. `bestseller` و`oldest` اتضافوا لـ openapi.json. الفرونت يعمل
sync للـ types بعده.
Delivery "✅ فرونت FE-5 لـ FE-8 (2026-12-13)": FE-5: ترتيب الأكثر مبيعاً والأقدم وفلتر اللغة في /books (URL state).
اللغة اختيار واحد لأن الـ API بياخد قيمة واحدة.
🔵 (2026-12-13) بعد مراجعة Ziad: فلتر اللغة بقى checkboxes زي الفريم.

## Implemented

`/books` sorts by best seller and oldest, and filters by language with checkboxes, all in the URL.

## Where

- `src/modules/catalog/components/sort-select.tsx` and `sort-select.test.tsx` ("offers the four supported sorts as
  enabled options", "navigates through the URL helpers and resets the page").
- `src/modules/catalog/components/filter-fields.tsx` — language checkboxes.

## Acceptance

- [x] Sort and language in the URL — evidence: `sort-select.test.tsx`.

## Notes

Backend side: AlAsmaPro T022.

## Bugs

None recorded.
