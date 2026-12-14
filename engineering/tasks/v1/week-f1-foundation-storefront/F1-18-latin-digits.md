# F1-18 · توحيد الأرقام Latin

Status: Done
Depends on: F1-15
Track: Wave 5 · Antigravity (Claude Sonnet 5.5) · صغيرة

## Required

**الهدف:** تصحيح مخالفة F1.11a لقرار الأرقام.

**بيعتمد على:** F1.11a

**اللي هيتنفذ:**

1. جدول تدقيق 9 boards (Latin، فاصلة آلاف، نقطة عشرية، `{n} ج.م`، السعر القديم رقم بس، `خصم 20%`) بـ `Store.dc.html` مرجعاً.
2. تصحيح دوال `format` والـ Pagination و4 أرقام في `ar.json`.

## Implemented

- All numbers rendered with Latin digits through the format helpers; no Arabic-Indic digits in `src/` except the admin money input (which converts them) and test fixtures.

## Where

- `src/shared/lib/format/format.ts` — Latin-digit formatting
- `src/shared/lib/format/format.test.ts` — digit tests

## Acceptance

- [x] مفيش أرقام عربية-هندية في `src/` (grep) — evidence: grep at HEAD: only the admin money input and fixtures

## Notes

- Old name (Notion): F1.11d.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `6e55341`، 441 اختبار). القرار نفسه كان محسوم من 2026-10-20 (سؤال 8)، ومفيش قرار جديد. تحقق Ziad: e2e الكامل 99 ✅ و42 skipped وصفر فشل، `.env` مش متتبّع.

## Bugs

None recorded.
