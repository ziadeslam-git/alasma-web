# F2-86 · سد ثغرة الـ reuse في اختبارات real-API (+ 86b + 86c)

Status: Done Depends on: — Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الاسم القديم:** — (مهمة جديدة من جرد الكود 2026-11-20).

**الهدف:** اختبارات real-API ما تقدرش تكلّم API غير معزول (الداتابيز `_FrontendDev`) ولا تبعت إيميلات حقيقية، حتى لو حد ظبط البورت غلط.

**بيعتمد على:** — (الأمان أولاً قبل أي مهمة تانية في الأسبوع).

**بيأثر على:** `playwright.config.ts` وكل specs `real-*`.

**الأماكن والملفات:** `e2e/support/real-api-port.ts` (وحدة نقية) · `src/test/real-api-port.test.ts` (15 اختبار) · `playwright.config.ts` · `e2e/support/{real-api-server.ts, real-api.ts}` · `e2e/{real-seo, auth-real-api, auth-screens-real-api, real-catalog}.spec.ts` · `AGENTS.md`.

**اللي هيتنفذ:**

1. `startRealApi()` في `e2e/support/real-api-server.ts`: ما يستخدمش API شغال على البورت من غير `E2E_REUSE_API=1` صريح. من غيره: يشغّل API جديد (بالفحص والتفضية الموجودين).
2. رفض ثابت (من غير أي نداء شبكة) لو البورت 5198 (الباك إند الأساسي)، حتى مع `E2E_REUSE_API=1`.
3. الـ specs التلاتة (`real-cart-checkout` و`real-catalog` و`real-orders-edit`) تمر على نفس الحارس بدل `requireRealApi()` لوحدها.
4. اختبارات وحدة للحارس (من غير داتابيز ولا API).
5. توثيق في AGENTS.md: 5391 بورت داخلي للـ spec، والـ reuse بمتغير صريح، و5198 ممنوع.

**بوابة القبول:** typecheck وlint وlint:css وformat:check ✅ · اختبارات الحارس ✅ · تشغيل `E2E_REAL_API=1 E2E_API_PORT=5198` بيرفض فوراً ومفيش ولا نداء للـ API · تشغيل عادي بيشغّل API جديد على `_FrontendDev` ويفضّي Smtp وCloudinary.

**خارج المهمة:** أي تعديل في الباك إند، وأي تشغيل لـ e2e على 5198 أو الداتابيز الرئيسية، وأي إصلاح لمشاكل تانية.

**المراجع:** جرد الكود 2026-11-20 (B9 والـ Findings 1)، وصفحة Runbook (قسم real-API)، `docs/frontend-dev-setup.md` في الباك إند.

## Implemented

- `e2e/support/real-api-port.ts` (وحدة نقية): 5198 مرفوض دايماً حتى مع `E2E_REUSE_API=1`، البورت 1–65535 والافتراضي 5391، والـ reuse بـ `E2E_REUSE_API=1` بس.
- `playwright.config.ts` بيطبّق الحارس عند التحميل، والـ specs الحقيقية على `next dev` (3101).
- 86b: نقص بيانات الدخول بيرمي خطأ في `beforeAll`.

## Where

- `e2e/support/real-api-port.ts` — الحارس
- `playwright.config.ts` — التطبيق وبورت 3101
- `e2e/support/real-api-server.ts` · `real-api.ts`
- `src/test/real-api-port.test.ts` — اختبارات الحارس

## Acceptance

- [x] اختبارات الحارس — evidence: `real-api-port.test.ts`
- [x] `E2E_API_PORT=5198` بيرفض فوراً — evidence: `real-api-port.ts`, `real-api-port.test.ts`
- [x] typecheck وlint وlint:css وformat:check — evidence: Notion (2026-11-20)

## Notes

**النطاق النهائي (2026-11-20، الوكيل: Claude Code):** الحارس اتنقل لمستوى `playwright.config.ts` (الـ config بيتحمّل قبل أي حاجة، فشيك واحد يغطي كل الـ specs) عبر وحدة نقية `e2e/support/real-api-port.ts`: 5198 مرفوض دايماً، والبورت لازم رقم صحيح 1–65535 (الافتراضي 5391)، والـ reuse بـ `E2E_REUSE_API=1` بس، وسيرفرَي 3100 و3101 بياخدوا نفس الأصل من نفس البورت.

**النتيجة (2026-11-20):** typecheck/lint/lint:css/format:check ✅ · اختبارات الوحدة 1083 من 1083 (كانت 1068، +15 للحارس) · `playwright test --list` من غير env = 849 اختبار في 53 ملف (زي الأساس) · البورت 5198 بيفشل عند تحميل الـ config حتى مع `E2E_REUSE_API=1` · `5391x` مرفوض · 5391 بيتحمّل. لم يتم تشغيل أي e2e أو build. ملاحظة: specs الـ real-API التلاتة بقت بتشغّل API معزول خاص بيها (workers=1)، و`seo.spec.ts` بيعمل GET واحد بس على الباك الرئيسي (مفيش كتابة). **متابعات (2026-11-20):** 86b — الـ specs بتفشل (مش بتتخطّى) لو ناقص `E2E_CUSTOMER_*` وقت التشغيل، و`real-catalog` مش محتاج حساب. 86c — أول تشغيل حقيقي كشف إن الـ build على 3100 بيعمل prerender للرئيسية قبل ما الـ API المعزول يقوم، فبتتخزّن صفحة أخطاء لـ 300 ثانية (أثر جانبي لـ 86، كان مخفي لأن الـ build كان بيضرب 5198). الحل: الـ specs التلاتة الحقيقية بتشتغل على سيرفر 3101 (next dev). تشغيل `real-catalog` على API معزول + داتا `DEMO-*`: 3 من 3 ✅ (1.2 دقيقة). الداتابيز `_FrontendDev` مزروعة فعلاً. باقي للأسبوع: تشغيل `real-cart-checkout` و`real-orders-edit` على الإعداد الجديد (بحساب عميل حقيقي)، وفحص «الكتالوج فاضي» برسالة واضحة لو احتاجنا.

**النتيجة ✅:** `real-catalog` نجح 3 من 3 على API معزول. `git push` فشل مرة بـ DNS عند Ziad (خارج الكود).

## Bugs

None recorded.
