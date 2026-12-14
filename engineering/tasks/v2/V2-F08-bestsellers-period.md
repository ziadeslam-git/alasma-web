# V2-F08 · فترات «الأكثر مبيعاً»

Status: To Do Depends on: —

## What

The week / month / all-time tabs on the best sellers page (flag `bestsellers-period`).

## Why

- `features.ts`: "the API has one 90-day ranking".
- Main spec (client document, قسم الكتب الأكثر مبيعًا): «ينبغي أن يعتمد الترتيب التلقائي على بيانات المبيعات المسجلة في
  النظام، مع تحديد فترة احتساب المبيعات وطريقة التعامل مع المرتجعات لاحقًا.»

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/bestsellers-view.tsx` wraps the period tabs in
`FeatureGate badge="inline" feature="bestsellers-period"`; `GET /books/best-sellers` takes `limit` only.

### Screens and API

| Screen / route                | Component(s)                                  | Endpoint (METHOD path)                     | Fields shown (from the response)                                                  | States                                                                       |
| ----------------------------- | --------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Best sellers · `/bestsellers` | `bestsellers-view.tsx`, `get-best-sellers.ts` | `GET /api/v1/books/best-sellers` (`limit`) | `[BookCardDto]` ranked over 90 days of delivered orders; no period parameter (Q2) | loading; empty; error; soon: `bestsellers-period` (inline badge on the tabs) |

## Acceptance Criteria

- [ ] Each tab shows the API ranking for its period.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Is a period parameter wanted, or are the tabs removed from the design? -> Answer: unanswered (Ziad)
- Q2: If kept, the period parameter name and values (week, month, all). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
