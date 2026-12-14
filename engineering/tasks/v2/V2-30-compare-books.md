# V2-30 · مقارنة الكتب

Status: To Do Depends on: AlAsmaPro V2-30
Pair: AlAsmaPro V2-30

## What

Backend item: مقارنة الكتب (V1 Closing Plan §5). Frontend side: the compare page of `design/Compare.dc.html` («قارن
حتى 4 كتب جنبًا إلى جنب») and its entry points (flag `compare-books`).

## Why

- Open Questions #6: «مقارنة الكتب (Compare): خارج V1 حتى القرار». BRD B12.
- Design Coverage Audit: Compare «⏸ مؤجل عن قصد»، 7c مهمة 54: «V2 رسمياً».
- V1 Closing Plan §5: «المقارنة».

## How

Not planned yet.

From code (c225f6b): `compare-books` is `soon` in `src/shared/config/features.ts`; no component reads it and there is
no route.

## Acceptance Criteria

- [ ] The page matches `design/Compare.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-30 not planned (its Q2 asks whether a backend endpoint is needed).

## Open Questions

- Q1: Is the compare list kept on the client or by the API? -> Answer: unanswered (Ziad)
- Q2: Which fields are compared, and does the API send them? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
