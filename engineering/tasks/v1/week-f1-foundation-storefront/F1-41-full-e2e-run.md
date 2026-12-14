# F1-41 · تشغيل اختبارات e2e الكاملة

Status: Done
Depends on: F1-40
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** قياس حقيقي للـ e2e بعد إقفال F1.

**بيعتمد على:** مهمة 40.

**اللي هيتنفذ:**

1. تشغيل `pnpm test:e2e` الكامل (لو في فشل timeout: إعادة بـ `--workers=2` قبل ما يتصنّف flake).
2. تسجيل الأعداد من المخرج (المتوقّع قريب من آخر قياس: 299 ✅ و5ق5 skipped وصفر فشل).

**خارج المهمة:** إصلاح الفشل (بطاقة جديدة برقم جديد).

**المراجع:** Runbook في أول الصفحة.

## Implemented

- No code change: full e2e run on the live API; the two failing specs were handed to F1-48.

## Where

- `playwright.config.ts` — projects that were run

## Acceptance

- [x] صفر فشل، وأي فشل موجود متسجّل باسمه وسببه — evidence: Notion result 2026-11-15 (314 passed, 6 failed and named → F1-48, 58 skipped)

## Notes

- Old name (Notion): بند (ب) في خطة إقفال F1
- Old name: item (ب) of the F1 closing plan. Verification-only task: no code change to find; evidence is the recorded run.

Notion record:

**النتيجة (2026-11-15):** الـ suite خلصت كاملة على الـ API الحي (5198) في 5.8 دقيقة: **314 ✅ · 6 ❌ · 58 skipped** (mobile-360: 105/2/19، tablet-768: 105/2/19، desktop-1280: 104/2/20). الـ 6 فشل = اختباران × 3 مقاسات، كلهم مش من تراجع مؤكد: (1) `seo.spec.ts:21`: canonical الرئيسية رجعت `http://localhost:3000` بدون سلاش بينما الاختبار متوقّع سلاش في الآخر، و`.env.local` فيه `SITE_URL` مكرّر 3 مرات؛ السبب لسه مش متحقّق. (2) `seo.spec.ts:97`: بيفترض إن الـ API واقف وبيتوقّع 5xx للـ sitemap، فهيفشل دايماً لما الباك يكون شغال. الـ 58 skipped = مواصفات الـ real-API (`auth-real-api` و`auth-screens-real-api` و`real-cart-checkout` و`real-catalog` و`real-orders-edit` و`real-seo`) لأن `E2E_REAL_API=1` مش متضبط، + مواصفة `home-dev` محددة بـ viewport. ملاحظة: مواصفات الـ real-API بتشغّل الـ API بنفسها (`dotnet run` على منفذ 5391 من `../AlAsmaPro`)، فلازم تتشغّل من نافذة فيها متغيّرات الـ FrontendDev عشان متلوتش قاعدة المطوّر الأساسية. الإصلاح في مهمة 48. لا تعديل كود.

## Bugs

None recorded.
