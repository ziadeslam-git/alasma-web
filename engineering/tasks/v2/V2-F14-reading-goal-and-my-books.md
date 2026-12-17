# V2-F14 · هدف القراءة و«كتبي»

Status: To Do Depends on: —

## What

> 2026-12-17: «كتبي» moved to V1 closing, see [T045](../v1/closing/phase-2-api-gaps/T045-my-books-page.md) (decision 013). The reading-goal card stays here.

The reading-goal card in the account sidebar (flag `reading-goal`) and the «كتبي» library of bought books (flag
`my-books`).

## Why

- `features.ts`: "V2: no goal or progress API (Task 41)" and "V2: no purchased-books library API (Task 41)".
- Design Coverage Audit مهمة 65: «أغلب الفريم V2 بقرار Ziad».
- Main spec: no line asks for a reading goal or a «كتبي» library. The e-book line that «كتبي» may depend on is in
  [V2-F01](V2-F01-ebook-and-format-prices.md).

## How

Not planned yet.

From code (c225f6b): both flags are `hidden`. `src/modules/account/components/account-shell.tsx` gates the goal card;
`account-nav.tsx` gates the entry, whose link is the placeholder `#my-books` (no route).

### Screens and API

| Screen / route                      | Component(s)        | Endpoint (METHOD path)          | Fields shown (from the response) | States                 |
| ----------------------------------- | ------------------- | ------------------------------- | -------------------------------- | ---------------------- |
| Reading goal card · account sidebar | `account-shell.tsx` | goal and progress: no route, Q3 | —                                | hidden: `reading-goal` |

| Screen / route                                 | Component(s)      | Endpoint (METHOD path)                    | Fields shown (from the response)                                                                     | States             |
| ---------------------------------------------- | ----------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| «كتبي» · new account route (today `#my-books`) | `account-nav.tsx` | `GET /api/v1/orders` (`status=Delivered`) | `OrderListItemDto` has no book list (only `itemsCount`), so the library cannot be built from it (Q3) | hidden: `my-books` |

## Acceptance Criteria

- [ ] «كتبي» lists the customer's books from the API; the goal card shows progress from the API.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: «كتبي»: delivered orders only, and is it tied to e-books (V2-F01)? -> Answer: unanswered (Ziad)
- Q2: Reading goal: how is progress counted? -> Answer: unanswered (Ziad)
- Q3: The contract for both (bought books list, goal and progress). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
