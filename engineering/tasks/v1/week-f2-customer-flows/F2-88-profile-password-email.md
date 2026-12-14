# F2-88 · الحساب: تعديل البروفايل وتغيير الإيميل وكلمة السر وlogout-all وإعادة إرسال التأكيد (+ 88b)

Status: Done Depends on: F2-2 Track: 🔵 A · الأساس والحساب

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** العميل يعدّل بياناته ويغيّر كلمة المرور ويخرج من كل الأجهزة ويعيد إرسال تأكيد الإيميل.

**بيعتمد على:** مهمة 2 · **بيأثر على:** `/account/profile` وبانر الإيميل غير المؤكد وأعلام `profile-edit` و`resend-confirmation` و`email-change`.

**بيكلم:** نقاط `/me` للتعديل، تغيير كلمة المرور، logout-all، إعادة إرسال التأكيد (من `openapi.json`).

**الأماكن والملفات:** وحدتا auth وauth-screens، ووحدة account (نماذج `/account/profile`)، `UnconfirmedEmailBanner`، `features.ts` و`routes.ts` و`eslint.config.mjs` والاختبارات.

## Implemented

- `/account/profile`: `ProfileEditView` بنماذج البروفايل (`PUT /me`) وتغيير كلمة المرور (`POST /auth/change-password`) والخروج من كل الأجهزة (`POST /auth/logout-all`).
- تغيير الإيميل: `ChangeEmailForm` على `POST /me/email`، وصفحة التأكيد `/confirm-email-change` (`POST /auth/confirm-email-change`).
- إعادة إرسال التأكيد: `ResendConfirmation` (`POST /auth/resend-confirmation`).
- أعلام في `features.ts`: `profile-edit` و`resend-confirmation` و`email-change` live، و`profile-extra-fields` و`reading-preferences` و`account-delete` soon.

## Where

- `src/modules/account/components/profile-edit-view.tsx` · `profile-form.tsx` · `change-password-form.tsx` · `change-email-form.tsx` · `logout-all-section.tsx` · `danger-zone.tsx` · `soon-profile-fields.tsx`
- `src/modules/account/api/profile-api.ts` — `GET/PUT /me` و`POST /me/email`
- `src/modules/auth/api/auth-api.ts` · `src/modules/auth/components/resend-confirmation.tsx`
- `src/app/(account)/account/profile/page.tsx` · `src/app/(auth)/confirm-email-change/page.tsx`
- `src/modules/account/components/profile-forms.test.tsx` · `profile-edit-view.test.tsx` · `api/profile-api.test.ts` · `api/profile-network.test.ts` — الاختبارات

## Acceptance

- [x] تعديل البروفايل وكلمة المرور وlogout-all وإعادة الإرسال — evidence: `profile-forms.test.tsx`, `profile-api.test.ts`
- [x] تغيير الإيميل خلف `email-change` — evidence: `src/shared/config/features.ts`

## Notes

- اتغيّر لاحقاً: `email-change` بقى **live** وصفحة `/confirm-email-change` اتبنت في الإقفال (FE-8، 2026-12-13). في Notion F2 كان soon.
- قرار 12 (تعديل البروفايل soon) اتلغى بالمهمة دي.

**النتيجة (2026-11-21) ✅:** commit `af33ed6`. 88b: `email-change` فضل soon لحد ما صفحة التأكيد تتبني (محتاجة مسار اللينك من الباك إند)، وفحص خصوصية في إعادة الإرسال بالإيميل.

## Bugs

None recorded.
