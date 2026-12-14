# T006 · شارة «إصدار الدار» على كتب الدار (F-A6)

Status: Done Depends on: — Track: V1 closing · المرحلة A

## Required

From the plan, المرحلة A, row F-A6:

- What: شارة «إصدار الدار» على شكل مدالية فوق غلاف كتب الدار.
- Why: قرار Ziad 2026-12-09 (isOwn).
- How: مكوّن badge بـ tokens، يظهر لما `isOwn=true` في الكارت وصفحة الكتاب؛ النص في ar.json.
- Location: catalog/components (book-card, book page).
- Validation: unit + لقطات 390/1280؛ ⏸️ مستنية «نفّذ» من Ziad.

Design decision (Ziad, 2026-12-09): مدالية ذهبية في ركن الغلاف، والريشة الذهبية (من شعار الدار) مكان النجمة.
Question 2: ✅ isOwn: شارة مدالية (F-A6).

## Implemented

A `HouseMedal` component shown on book cards and the book page when `isOwn` is true.

## Where

- `src/modules/catalog/components/house-medal.tsx`, `house-medal.module.css`.
- Used in `src/modules/catalog/components/book-card.tsx` and `book-details-view.tsx`.
- Tests: `house-medal.test.tsx` ("names the medal for assistive technology"), `book-card.test.tsx` (`isOwn` cases).

## Acceptance

- [x] The medal shows only for `isOwn = true` — evidence: `book-card.test.tsx`.
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

Notion does not record Ziad's «نفّذ»; the code has the medal at a693eae.

## Bugs

None recorded.
