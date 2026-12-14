# T038 · شاشات أدمن مستنية باك

Status: Blocked Depends on: —

## What

From the plan "ملاحظات Ziad على الأدمن (2026-12-13)": ⏸ محتاج باك: شاشة الشحن، السلات المتروكة، أقسام الرئيسية،
أين تجد الكتب، إرسال حملات النشرة.

## Why

These screens have no API behind them.

## How

Already in place at 3e4c54d: `admin/shipping/zones` and `admin/newsletter` pages exist; `where-to-find` is `soon` ("no page
yet"); `home-editor-pick` and `home-team-picks` are `soon`. Each screen gets its own task once the backend contract
exists.

## Acceptance Criteria

- [ ] Each screen is planned on a backend contract or recorded as V2.

## Blockers

- Backend contracts and Ziad's V1/V2 decision (AlAsmaPro T023).

## Open Questions

None here; the V1/V2 question is in AlAsmaPro T023.

## Bugs

None recorded.
