# F1-14 · نسيت كلمة المرور وإعادة التعيين وتأكيد الإيميل

Status: Done
Depends on: F1-13
Track: Wave 4 · Antigravity (Claude Sonnet 5.5) · متوسطة

## Required

**الهدف:** دورة استرجاع الحساب (مفيش Boards لها: تتبني من الـ primitives والـ tokens).

**بيعتمد على:** F1.10a

**اللي هيتنفذ:**

1. Forgot: رد نجاح موحّد (202) لأي إيميل، ورسالة 429 مع تعطيل الزر لمدة Retry-After، ورسالة الشبكة.
2. Reset: التوكن بيتشال من الـ URL بعد التحميل، وبيبعت `userId` و`token` و`newPassword` فقط، ورسائل لـ 400.
3. Confirm email: نداء واحد حتى تحت StrictMode وتنضيف الـ URL، وحالة رابط غير صالح.
4. إعادة إرسال التأكيد: عنصر Soon خامل لحد الباك إند S4.

**خارج المهمة:** endpoint إعادة الإرسال.

## Implemented

- `/forgot-password` (honours `Retry-After`), `/reset-password` (reads `userId` and `token`, removes them from the URL with `history.replaceState`, sends `userId`, `token`, `newPassword`), `/confirm-email` (single call, resend by email).
- Resend confirmation behind `FeatureGate feature="resend-confirmation" whenSoon="hide"` (the key is `live` at HEAD).

## Where

- `src/app/(auth)/forgot-password/page.tsx` — route
- `src/app/(auth)/reset-password/page.tsx` — route
- `src/app/(auth)/confirm-email/page.tsx` — route
- `src/modules/auth-screens/components/forgot-password-form.tsx` — form (+ test)
- `src/modules/auth-screens/components/reset-password-form.tsx` — form (+ test)
- `src/modules/auth-screens/components/confirm-email-page.tsx` — confirm page (+ test)
- `src/modules/auth-screens/components/resend-by-email.tsx` — resend (+ test)
- `src/modules/auth-screens/use-link-params.ts` — read and strip link params
- `e2e/auth-recovery-pages.spec.ts` — one h1 per recovery page

## Acceptance

- [x] اختبارات المكوّنات وaxe وe2e (`forgot-password` و`reset-password` و`confirm-email` بعنوان h1 واحد) — evidence: `e2e/auth-recovery-pages.spec.ts` + component tests

## Notes

- Old name (Notion): F1.10b.

Notion record:

**النتيجة:** اتنفذت. **S4** (`POST /auth/resend-confirmation`) لسه ما اتبنتش (الباك إند Week 4 تقريباً).

## Bugs

- 2026-12-07 · Ziad: رابط إعادة تعيين كلمة المرور (خطأ 4 في مراجعة الأعطال) → cause: مفيش عيب في الكود: `/reset-password` بيقرا `userId` و`token` وبيمسحهم من العنوان، والتوكن Base64Url من الباك، والدومين في الإيميل صح → fix: none needed (`src/modules/auth-screens/use-link-params.ts`) · status: Not reproduced; end-to-end confirmation from Ziad pending
