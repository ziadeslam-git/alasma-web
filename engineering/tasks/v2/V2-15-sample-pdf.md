# V2-15 · رابط PDF نموذجي للكتاب (FR-CAT-06)

Status: To Do Depends on: AlAsmaPro V2-15
Pair: AlAsmaPro V2-15

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): رابط PDF نموذجي للكتاب (FR-CAT-06). Frontend side: the sample action
on the book page.

## Why

- Open Questions §6 (قرار Ziad): «عينة PDF والإبلاغ عن خطأ والرابط المختصر و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit, Week F3 مهمة 64 (2026-12-09): «العينة والمشاركة مطفيين بـ«قريباً» (قرار Ziad)».
- Main spec (V1 page, ميزات V1): «صفحة الكتاب | ISBN، المؤلف، المترجم، سنة الإصدار، نوع الغلاف، عدد الصفحات، الوسوم،
  رابط PDF نموذجي».
- Main spec (client document, عيّنة قراءة اختيارية للكتب): «تدعم المنصة توفير عيّنة قراءة لبعض الكتب بشكل اختياري. تتمكن
  الإدارة من رفع عيّنة القراءة وإضافتها للكتاب من لوحة التحكم، ولا يشترط توفير عيّنة لكل كتاب.» and «تُعرض عيّنة القراءة
  داخل الموقع باستخدام قارئ مدمج». The V1 page moves «القارئ المدمج» out of V1 (§9).

## How

Not planned yet.

From code (c225f6b):

- Flag `book-sample-pdf` = `soon` (`src/shared/config/features.ts`).
- `src/modules/catalog/components/book-details-view.tsx`: `FeatureGate badge="inline" feature="book-sample-pdf"` in
  the actions row, and a second gate with `whenSoon="hide"` lower in the page.
- Frame: `design/Product.dc.html`. Contract: no sample field on the book DTOs.

### Screens and API

| Screen / route              | Component(s)                                                                                                | Endpoint (METHOD path)     | Fields shown (from the response)                                                                                | States                                                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Book page · `/books/[slug]` | `book-details-view.tsx` (two `FeatureGate feature="book-sample-pdf"` spots), frame `design/Product.dc.html` | `GET /api/v1/books/{slug}` | `BookDetailsDto` today: no sample field. Sample link field: new column in AlAsmaPro V2-15 with no name yet (Q3) | soon: `book-sample-pdf` (inline badge in the actions row, hidden lower down); hidden when the book has no sample; error: link fails to open (Q1) |

| Screen / route                                             | Component(s)                           | Endpoint (METHOD path)                                                                    | Fields shown (from the response)                                                                                                   | States                                                                             |
| ---------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Book form · `/admin/books/[id]` and `/admin/book-requests` | admin book form (`admin-books` module) | `PUT /api/v1/admin/books/{id}`, `POST /api/v1/admin/book-requests/books/{bookId}/details` | body `UpdateBookForm` (multipart) + the sample file: field name and limits = Q3 (AlAsmaPro V2-15 says new `FileCategory`, no name) | uploading; error (type or size); permission: `Books.Edit` or `BookRequests.Submit` |

## Acceptance Criteria

- [ ] `book-sample-pdf` turns `live` only after AlAsmaPro V2-15 is Done and the real-API e2e passed on Ziad's machine
      (V1 Closing Plan §1).
- [ ] The action matches `design/Product.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-15 not built.

## Open Questions

- Q1: Does the sample open in a new tab, in a viewer on the page, or download? -> Answer: unanswered (Ziad)
- Q2: Visitors too, or signed-in customers only? -> Answer: unanswered (Ziad)
- Q3: The contract: the upload field on the book forms and the read field on `BookDetailsDto` (a URL, or a protected
  link for the embedded reader)? AlAsmaPro V2-15 names only a new column and a new file category. -> Answer: unanswered
  (Ziad)

## Bugs

None recorded.
