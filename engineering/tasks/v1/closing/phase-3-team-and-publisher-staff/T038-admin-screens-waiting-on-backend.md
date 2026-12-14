# T038 · شاشات أدمن مستنية باك

Status: Blocked Depends on: —

## What

From the plan "ملاحظات Ziad على الأدمن (2026-12-13)": ⏸ محتاج باك: شاشة الشحن، السلات المتروكة، أقسام الرئيسية،
أين تجد الكتب، إرسال حملات النشرة.

## Why

These screens have no API behind them.

## How

Already in place at a693eae: `admin/shipping/zones` and `admin/newsletter` pages exist; `where-to-find` is `soon` ("no page
yet"); `home-team-picks` is `soon`. The book of the month and the editor's pick got their admin screen
(`/admin/highlights`) in a693eae ([T013](../phase-2-api-gaps/T013-book-of-the-month.md)), so of the home sections only
the team picks still wait on an API. Each screen gets its own task once the backend contract
exists.

## Acceptance Criteria

- [ ] Each screen is planned on a backend contract or recorded as V2.

## Blockers

- Backend contracts and Ziad's V1/V2 decision (AlAsmaPro T023).

## Open Questions

None here; the V1/V2 question is in AlAsmaPro T023.

## Bugs

None recorded.
