# V2-F02 · الإبلاغ عن خطأ في صفحة الكتاب

Status: To Do Depends on: —

## What

The «إبلاغ عن خطأ» action on the book page (flag `book-report-error`).

## Why

- Open Questions §6 (قرار Ziad): «عينة PDF والإبلاغ عن خطأ والرابط المختصر و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit, Product: «… إبلاغ وربط قصير = soon».
- Main spec (client document, قرار مبدئي معتمد: الإبلاغ عن خطأ في بيانات الكتاب): «تتضمن صفحة الكتاب زرًا بعنوان
  «الإبلاغ عن خطأ»، يتيح للعميل تحديد نوع الخطأ وكتابة تفاصيله. تصل البلاغات إلى الإدارة لمراجعتها وتصحيح البيانات عند
  الحاجة.»
- Main spec (V1 page, §7 بانتظار قرار Ziad): «زر «الإبلاغ عن خطأ»».

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/book-details-view.tsx` gates it with
`FeatureGate feature="book-report-error"` and `whenSoon="hide"`.

### Screens and API

| Screen / route                  | Component(s)                                                                           | Endpoint (METHOD path)                    | Fields shown (from the response)                              | States                                                      |
| ------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Report dialog · `/books/[slug]` | `book-details-view.tsx` (`FeatureGate feature="book-report-error"`, `whenSoon="hide"`) | `GET /api/v1/books/{slug}`                | `BookDetailsDto` `id`, `title` (the book the report is about) | soon: `book-report-error` (hidden); submitting; sent; error |
|                                 |                                                                                        | submit report: no route, Open Question Q3 | error type, details (client document)                         |                                                             |

| Screen / route                     | Component(s) | Endpoint (METHOD path)         | Fields shown (from the response) | States                                                |
| ---------------------------------- | ------------ | ------------------------------ | -------------------------------- | ----------------------------------------------------- |
| Reports inbox · admin (route = Q1) | no frame     | list, mark fixed: no route, Q3 | —                                | loading; empty; error; permission: Q3 (`Books.Edit`?) |

## Acceptance Criteria

- [ ] `book-report-error` turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine
      (V1 Closing Plan §1).

## Blockers

- No backend item in the AlAsmaPro V2 list.

## Open Questions

- Q1: What does the customer report, and where does the owner read it? -> Answer: unanswered (Ziad)
- Q2: Which backend item delivers it? -> Answer: unanswered (Ziad)
- Q3: The contract (submit, error types, admin list and status, permission). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
