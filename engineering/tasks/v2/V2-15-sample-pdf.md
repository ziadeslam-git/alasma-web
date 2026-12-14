# V2-15 · رابط PDF نموذجي للكتاب (FR-CAT-06)

Status: To Do Depends on: AlAsmaPro V2-15
Pair: AlAsmaPro V2-15

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): رابط PDF نموذجي للكتاب (FR-CAT-06). Frontend side: the sample action
on the book page.

## Why

- Open Questions §6 (قرار Ziad): «عينة PDF والإبلاغ عن خطأ والرابط المختصر و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit, Week F3 مهمة 64 (2026-12-09): «العينة والمشاركة مطفيين بـ«قريباً» (قرار Ziad)».

## How

Not planned yet.

From code (c225f6b):

- Flag `book-sample-pdf` = `soon` (`src/shared/config/features.ts`).
- `src/modules/catalog/components/book-details-view.tsx`: `FeatureGate badge="inline" feature="book-sample-pdf"` in
  the actions row, and a second gate with `whenSoon="hide"` lower in the page.
- Frame: `design/Product.dc.html`. Contract: no sample field on the book DTOs.

## Acceptance Criteria

- [ ] `book-sample-pdf` turns `live` only after AlAsmaPro V2-15 is Done and the real-API e2e passed on Ziad's machine
      (V1 Closing Plan §1).
- [ ] The action matches `design/Product.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-15 not built.

## Open Questions

- Q1: Does the sample open in a new tab, in a viewer on the page, or download? -> Answer: unanswered (Ziad)
- Q2: Visitors too, or signed-in customers only? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
