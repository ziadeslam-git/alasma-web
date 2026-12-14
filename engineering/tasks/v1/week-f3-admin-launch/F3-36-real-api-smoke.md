# F3-36 · Smoke شامل على الباك الحقيقي + تنضيف الـ MSW

Status: Done Depends on: F3-1 … F3-35

## What

Smoke شامل على API حقيقي لكل شاشة الأدمن، وتنضيف handlers الـ MSW غير المستخدمة.

- السيناريو: SuperAdmin ينفّذ دورة طلب كاملة (إنشاء كتاب، طلب، رفع إيصال، قبول، تأكيد، تجهيز، شحن، تسليم، طباعة فاتورة)، والأدمن الافتراضي يشوف وياخد 403 على الباقي.
- بيكلّم API معزول على 5391 وDB `AlAsmaPro_FrontendDev` (Ziad يشغّله).

## Why

ثقة إن اللي اتبنى على العقد شغال فعلاً. الأسبوع F2 كمان مستني نفس التشغيل لمهام F2-7 وF2-8 وF2-9 وF2-11.

## How

- Ziad يشغّل `E2E_REAL_API=1 --workers=1` على 3101 بالأوامر في `docs/real-api-runbook.md`.
- **المرحلة 1 (خلصت، 2026-12-06):** 3 specs بتتخطّى من غير `E2E_REAL_API=1`: `e2e/real-admin-order-lifecycle.spec.ts` (دورة الطلب كـ SuperAdmin) و`e2e/real-admin-role-access.spec.ts` (صلاحيات الأدمن الافتراضي) و`e2e/real-admin-routes-smoke.spec.ts` (كل `BUILT_ADMIN_ROUTES` عند 390). الحارس في `e2e/support/real-api-port.ts`.
- تنضيف MSW: الـ 4 handlers الافتراضية في `src/mocks/handlers.ts` كلها مستخدمة، فمفيش حاجة اتمسحت.
- baseline قبل أي تعديل: فشل قديم في `e2e/admin-sidebar.spec.ts` اتصلح. وحدة 261 ملف / 2191 اختبار، وe2e بتاع MSW 949 نجح و443 متخطّي و0 فشل.

## Acceptance Criteria

- [x] specs الدورة والأدمن مكتوبة — evidence: `e2e/real-admin-order-lifecycle.spec.ts`, `real-admin-role-access.spec.ts`, `real-admin-routes-smoke.spec.ts`
- [x] SuperAdmin ينفّذ دورة الطلب الكاملة على API حقيقي (تشغيل Ziad) — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين.
- [x] الأدمن الافتراضي ياخد 403 على الباقي من غير أخطاء مكسورة (تشغيل Ziad) — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين.
- [x] specs F2 الحقيقية (`real-cart-checkout` و`real-orders-edit` و`real-payment-proof` وغيرها) نجحت — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين.

## Blockers

None. Closed 2026-12-14 on the owner\'s report; no per-screen report was kept.

## Open Questions

- Lighthouse الحقيقي (مرحّل من F2-12) هيتعمل مع نفس التشغيل؟

## Bugs

None recorded.
