# F1-75 · الهيكل وصفحات الخطأ: 404 و500 والفوتر وحواف الكارت ودرج الموبايل

Status: Done
Depends on: F1-45
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** من جولة 45/54: (A4) صفحات 404 لـ `/books/…` و`/authors/…` و`/categories/…` و`/pages/…` بتعرض هيدر وفوتر مرتين و`<main>` اتنين، (A5) صفحة الـ500 من غير هيدر وفوتر و`h1`/`main`، وعلى 360 «رمز المرجع» متداخل مع زر «الرئيسية»، (A6) الفوتر مش لاصق تحت في الصفحات القصيرة، (A7) كارت الدخول والـ404 والـ500 لاصقين في حواف الشاشة على 360، (A14) درج الموبايل للضيف من غير دخول وتسجيل.

**بيعتمد على:** مهمة 45.

## Implemented

- `(site)/not-found.tsx` and `(site)/error.tsx` keep the site shell; root 404 no longer double-wraps; `PageFrame` (100dvh column) keeps the footer at the bottom; 16px edges at 360; login/register in the drawer.

## Where

- `src/app/(site)/not-found.tsx` — site 404 (+ test)
- `src/app/(site)/error.tsx` — site error (+ test)
- `src/shared/layout/page-frame/page-frame.tsx` — PageFrame
- `src/shared/layout/status-pages/error-content.tsx` — error content
- `e2e/shell-pages.spec.ts` — shell e2e

## Acceptance

- [x] هيكل واحد، `main` واحد، الفوتر لاصق تحت، حواف 16px على 360، دخول/تسجيل في الدرج، على dev وعلى build إنتاج — evidence: `e2e/shell-pages.spec.ts`
- [x] لقطات قبل/بعد، وموافقة Ziad — evidence: Notion result 2026-11-17; week closed 2026-11-20

## Notes

Notion record:

**النتيجة (2026-11-17):** اتنفّذت (بانتظار كوميت Ziad). اتكرّر كل عيب قبل الإصلاح (spec جديد فشل 13/13 قبل) واتتحقق على `next dev` وعلى build إنتاج. A4: `not-found.tsx` الجذري كان بيلف نفسه في `SiteShell` مرة تانية → محتوى 404 بدون shell + `(site)/not-found.tsx` جديد: المسارات الأربعة بقت هيدر وفوتر و`main` و`h1` واحد. A5: `error.tsx` كان فوق الـlayout → `(site)/error.tsx` جديد بيحافظ على الـshell، والـ`ErrorContent` فيه `h1` وحواف و«رمز المرجع» في سطر لحده. حد: `global-error.tsx` بيستبدل الـroot layout فممكن نحافظ على shell هناك، ففيه `main` و`h1` بس. A6: `PageFrame` جديد (عمود بارتفاع `100dvh`) فالفوتر بقى لاصق تحت من غير scroll إضافي. A7: كارت الدخول `min(100% - var(--space-8), 520px)` (شاشات الدخول الخمسة والـ404 والـ500). A14: `GuestMenuLinks` جديد (تسجيل دخول وإنشاء حساب) أعلى درج الموبايل للضيف بس. فرق dev/إنتاج: `/pages/about` بترجّع 200 لما الـAPI يقف بسبب ISR (revalidate=3600) من تحميل مسبق، وبدون API أصلاً بترجّع 500 زي dev. الـgates: 1030 وحدة، e2e 383، real-API 433 بدون فشل. مش متغيّر: `(auth)` و`(account)` مفيهمش error boundary خاص، فالخطأ هناك بيرجع للجذري بدون shell.

## Bugs

None recorded.
