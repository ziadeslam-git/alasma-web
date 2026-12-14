# V2-F02 · الإبلاغ عن خطأ في صفحة الكتاب

Status: To Do Depends on: —

## What

The «إبلاغ عن خطأ» action on the book page (flag `book-report-error`).

## Why

- Open Questions §6 (قرار Ziad): «عينة PDF والإبلاغ عن خطأ والرابط المختصر و«مفيد» على التقييمات = قريباً».
- Design Coverage Audit, Product: «… إبلاغ وربط قصير = soon».

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/book-details-view.tsx` gates it with
`FeatureGate feature="book-report-error"` and `whenSoon="hide"`.

## Acceptance Criteria

- [ ] `book-report-error` turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine
      (V1 Closing Plan §1).

## Blockers

- No backend item in the AlAsmaPro V2 list.

## Open Questions

- Q1: What does the customer report, and where does the owner read it? -> Answer: unanswered (Ziad)
- Q2: Which backend item delivers it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
