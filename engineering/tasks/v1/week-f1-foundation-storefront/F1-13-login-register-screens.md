# F1-13 · شاشتا الدخول والتسجيل

Status: Done
Depends on: F1-12
Track: Wave 4 · Codex · متوسطة

## Required

**الهدف:** شاشتا الدخول والتسجيل.

**بيعتمد على:** F1.9

**اللي هيتنفذ:**

1. Login موحّد للأدمن والعميل (من غير "تذكرني").
2. Register: بعد النجاح حالة نجاح من غير تسجيل دخول تلقائي، ومن غير إرسال "الموافقة" للـ API.
3. تحقق على العميل بنفس قواعد كلمة المرور، ورسائل عربية للأخطاء، وفوكس على أول حقل غلط.
4. `next` آمن: قيم مرفوضة `//evil.com` و`https://evil.com` و`/\evil` و`javascript:`.

**خارج المهمة:** نسيت كلمة المرور (F1.10b).

## Implemented

- `/login` and `/register` pages with `LoginForm` / `RegisterForm`, field errors mapped from API codes, safe redirect after login (`isSafeRedirectPath` rejects `//evil.com`, `https://evil.com`, `/\evil`).
- Shared auth layout (`AuthSplit`, `AuthCard`); `LoginForm` renders nothing once authenticated (F1-84).

## Where

- `src/app/(auth)/login/page.tsx` — login route
- `src/app/(auth)/register/page.tsx` — register route
- `src/modules/auth-screens/components/login-form.tsx` — form (+ test)
- `src/modules/auth-screens/components/register-form.tsx` — form (+ test)
- `src/modules/auth-screens/validation.ts` — validation and safe redirect (+ test)
- `src/modules/auth-screens/field-errors.ts` — API error → field
- `src/app/(auth)/layout.tsx` — auth layout (+ test)
- `e2e/auth-screens-real-api.spec.ts` — real-API e2e

## Acceptance

- [x] 17 اختبار للدخول و9 للتسجيل (يشمل axe)، وe2e real-API — evidence: `login-form.test.tsx`, `register-form.test.tsx`, `e2e/auth-screens-real-api.spec.ts`

## Notes

- Old name (Notion): F1.10a.

Notion record:

**النتيجة:** اتنفذت. رابط الشروط في التسجيل بقى `FeatureLink` (`static-pages`)، وبقى live بعد بناء `/pages/terms` (B1). الأخطاء بتتعرض من `ApiError` في alert، والإيميل غير المؤكد بيدخل مع toast "أكّد إيميلك".

## Bugs

None recorded.
