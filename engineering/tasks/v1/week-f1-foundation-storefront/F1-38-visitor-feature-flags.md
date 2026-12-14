# F1-38 · ربط أعلام الزوار بـ /feature-flags/enabled

Status: Done
Depends on: F1-9
Track: Wave 7 · Codex · صغيرة

## Required

**الهدف:** الموقع يحترم أعلام المطوّر (إخفاء ميزة مقفولة من الباك إند).

**بيعتمد على:** F1.7c

**اللي هيتنفذ:**

1. قراءة `GET /feature-flags/enabled` على السيرفر (كاش قصير بوسم `feature-flags`)، وجدول ربط بين مفاتيح الباك إند (زي `Marketing.Coupons` و`Catalog.Reservations` و`Payments.Cod`) ومفاتيح `features.ts`.
2. القاعدة: الباك إند المقفول بيقفل الميزة؛ اللي الفرونت ما بناهوش يفضل soon بغض النظر عن الباك إند. فشل النداء = القايمة المحلية فقط.
3. اختبارات: مفعّل ومقفول وفشل وصف مفقود.

**خارج المهمة:** شاشة أعلام المطوّر (F3.11).

## Implemented

- Server reads `GET /feature-flags/enabled` (revalidate 60, tag `feature-flags`), maps backend flags to frontend keys, and provides them through `ServerFeatureFlagsProvider` / context.

## Where

- `src/shared/config/feature-flags/feature-flags.ts` — fetch and mapping
- `src/shared/config/feature-flags/server-feature-flags-provider.tsx` — provider
- `src/shared/config/feature-flags/feature-flags-context.tsx` — context
- `src/shared/config/feature-flags/feature-flags.test.tsx` — tests
- `e2e/feature-flags.spec.ts` — e2e
- `e2e/feature-flags-real-api.spec.ts` — real-API e2e

## Acceptance

- [x] الاختبارات، وتجربة على الـ API المعزول — evidence: `feature-flags.test.tsx`, `e2e/feature-flags-real-api.spec.ts`

## Notes

- Old name (Notion): T7.

Notion record:

**النتيجة (2026-11-18):** اتجرّبت على الـ API المعزول (مهمة 79). الـAPI رجّع 17 فلاج كلهم enabled وكلهم في الـmapping؛ مفيش ميزة live عندنا الباك إند قافلها، ومفيش تغيير في `features.ts` (14 live، 39 soon، 1 hidden). 4 فلاجز (Payments.Cod وManualTransfer وPublishing.ManuscriptRequests وReports.Dashboard) مالهمش مفتاح في الـstorefront. روابط CMS الـ8 في الفوتر بترجّع 200. تنبيه تصميمي: قايمة فاضية من الـAPI بتحوّل كل ميزة live مربوطة بفلاج لـ soon (منها روابط CMS)؛ اتسجّل ده كمخاطرة مش اتغيّر.

## Bugs

None recorded.
