# F2-12 · الأداء

Status: Done Depends on: F2-11 Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**المنفّذ والحجم (Notion):** Claude Code (كان Antigravity) · متوسطة

**الاسم القديم:** F2.14

**الهدف:** حجم الـ JS لكل صفحة معقول ومقاس.

**بيعتمد على:** مهمة 11 · **بيأثر على:** الرئيسية وصفحة الكتاب والسلة والـ checkout.

**اللي هيتنفذ:** مراجعة حجم الـ JS لكل صفحة (الرئيسية وصفحة الكتاب والسلة والـ checkout)، وتقسيم الكود (dynamic import للمكوّنات الثقيلة زي نوافذ التعديل والـ MiniCart لو تستاهل).

**بوابة القبول:** تقرير Lighthouse للرئيسية والكتاب والـ checkout ببيانات حقيقية.

**خارج المهمة:** تغيير تصميم.

## Implemented

- مدخل خفيف `@/modules/checkout/observer` (`AttemptSessionObserver`) بيشيل واجهة الـ checkout من الـ bundle المشترك.
- قاعدة ESLint `no-restricted-imports` بتمنع `@/modules/*/*` ما عدا `@/modules/checkout/observer`.

## Where

- `src/modules/checkout/observer.ts` — المدخل الخفيف
- `eslint.config.mjs` — القاعدة والاستثناء

## Acceptance

- [ ] تقرير Lighthouse للرئيسية والكتاب والـ checkout ببيانات حقيقية — اتقاس بـ Playwright بس؛ Lighthouse الحقيقي مرحّل (بند «ب»)

## Notes

**النتيجة (2026-11-22) ✅:** واجهة الـ checkout اتشالت من الـ bundle المشترك عن طريق مدخل خفيف `@/modules/checkout/observer`، يوفّر حوالي 13 KB gz في كل مسار غير checkout، وTBT على الموبايل نزل من حوالي 380 لـ 220ms. اتضافت قاعدة ESLint واستثناء في `AGENTS.md`. **القياس بـ Playwright مش Lighthouse حقيقي**؛ Lighthouse الحقيقي وقياس السلة والـ checkout مرحّلين.

## Bugs

None recorded.
