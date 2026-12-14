# F1-78 · جولة إغلاق: إخفاء القلب وإعادة الإرسال + axe

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** إخفاء آخر عناصر باهتة (قلب المفضلة وزراير إعادة إرسال التأكيد) بـ `whenSoon="hide"`، وaxe بعد كل اختبار كتالوج.

## Implemented

- `whenSoon="hide"` on the wishlist heart and the resend-confirmation buttons; axe after every catalog test.

## Where

- `src/shared/layout/site-header/site-header.tsx` — wishlist link gate
- `src/modules/auth-screens/components/register-form.tsx` — resend gate
- `src/modules/auth-screens/components/confirm-email-page.tsx` — resend gate

## Acceptance

- [x] No gate recorded; result 2026-11-18 (1049 unit, 420 e2e) — evidence: Notion result

## Notes

- Both features are `live` at HEAD, so the gates no longer hide anything.

Notion record:

**النتيجة (2026-11-18):** اتنفّذت (1049 unit، 420 e2e). الجزء بالـAPI الحقيقي اتأجل لمهمة 79 لعدم وجود متغيرات البيئة.

## Bugs

None recorded.
