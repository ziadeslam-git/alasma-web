# T022 · Smoke على السيرفر الحقيقي (C-1 · مهمة 36)

Status: Done Depends on: —

## What

From the plan, المرحلة C, row C-1 (مهمة 36):

- What: Smoke على السيرفر الحقيقي.
- Why: نتأكد إن كل شاشة شغالة على الإنتاج.
- How: تشغيل real-\* specs ضد staging/الاستضافة بحساب اختبار + قايمة يدوية للأدمن.
- Location: e2e/.
- Validation: Ziad يشغّل؛ تقرير pass/fail لكل شاشة.

Current state (0): 13 spec بالـ API الحقيقي موجودة (real-\*.spec.ts)، بتتشغل عند Ziad بس.
Order (7): ... ← C-3 وC-4 (باك وZiad) ← C-1 Smoke ← C-2 ← إطلاق.
Debugging page (2026-12-07): مهمة 36: Smoke حقيقي مفتوحة، كان هيكشف خطأ الفورم على قاعدة فاضية؛ تجربة دورة كاملة على
API حقيقي (إضافة كتاب، طلب، إيصال، قبول، شحن) وتقفل معاها F2 7 و8 و9.

## Why

Nothing has been checked end to end against production.

## How

1. After the hosting steps (AlAsmaPro T006) and the domain (T009).
2. Ziad runs the real-\* specs with a test account, plus the manual admin list.
3. Report pass/fail per screen; open a task for each failure.

## Acceptance Criteria

- [x] Every screen works: the owner's report on 2026-12-14 (no per-screen report was kept).
- [x] The full cycle passes on the real server: the owner's report on 2026-12-14.

## Blockers

None. Run before the domain was bought; the check on the final domain belongs to T009.

## Open Questions

None.

## Bugs

None recorded.
