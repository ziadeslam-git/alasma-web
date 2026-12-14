# F1-40 · بناء الإنتاج وفحص جدول المسارات

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** نتأكد إن الـ build أخضر بعد إقفال F1 وإن مفيش صفحة ثابتة أو ISR بقت ديناميكية (علامة ƒ).

**بيعتمد على:** الشجرة نضيفة (`git status --short` فاضي).

**اللي هيتنفذ:**

1. تشغيل `pnpm build` (PowerShell في `E:\Projects\alasma-web` أو worktree الوكيل).
2. قراءة جدول المسارات ومقارنته بآخر جدول (35 صفحة قبل إقفال F1): أي ƒ على صفحة ثابتة أو ISR = فشل.
3. تسجيل عدد الصفحات وأي فروق.

**خارج المهمة:** أي تعديل كود (لو في فشل يتفتح رقم جديد).

**المراجع:** خطة إقفال Week F1، قاعدة «مفيش layout بيقرا cookies أو headers».

## Implemented

- No code change: production build and route table check.

## Where

- `src/app` — route tree whose build output was checked

## Acceptance

- [x] build أخضر وجدول المسارات مطابق بلا ƒ على صفحات ثابتة أو ISR — evidence: Notion result 2026-11-15 (exit 0, 39 static pages; ƒ only on `/books`, `/authors`, `/categories/[slug]`, accepted)

## Notes

- Old name (Notion): بند (أ) في خطة إقفال F1
- Old name: item (أ) of the F1 closing plan. Verification-only task: no code change to find; evidence is the recorded run.

Notion record:

**النتيجة (2026-11-15):** `pnpm build` نجح بالـ exit 0 وبدون تحذيرات على الـ API الحي (`http://127.0.0.1:5198`، 5 أقسام جذرية)، 39 صفحة ثابتة. مفيش layout بيقرا `cookies()` أو `headers()`. الصفحات العامة — الرئيسية و`/categories` و`/authors/[slug]` و`/books/[slug]` و`/pages/[key]` — كلها ○ أو ●. الـ ƒ الوحيدة على صفحات عامة هي `/books` و`/authors` و`/categories/[slug]`، لأنها بتقرا `searchParams` (ترقيم وفلاتر). وده **مش تراجع**: الثلاثة كانوا ƒ في نتايج مهام 20 و24 و25 من قبل. الـ fetch نفسه متخزّن عبر `nextFetch({ revalidate })`، فاللي بيتنفذ لكل طلب هو الـ render فقط. **قرار (Claude Team Lead):** نقبل ƒ لصفحات القوائم اللي بتقرا الـ query، ونعدّل صياغة القاعدة لتكون «صفحات المتجر العامة static/ISR، ما عدا قوائم بتقرا searchParams». البدائل اللي اترفضت: نقل قراءة الـ query لكومبوننت client (بتكسر metadata لـ `?page=` والفلاتر والـ SEO)، وتجاهل المشكلة من غير توثيق. تحديث نص القاعدة في ملفات المشروع داخل مهمة 47. الـ ƒ التانية مقصودة: `/sitemap.xml` و`/sitemap/[id]` (`force-dynamic`)، وصفحات العميل الثلاثة (`/account/orders` و`/account/orders/[id]` و`/checkout/success/[orderId]`). صفحات العميل كلها noindex. مفيش أي تعديل كود ولا commit.

## Bugs

None recorded.
