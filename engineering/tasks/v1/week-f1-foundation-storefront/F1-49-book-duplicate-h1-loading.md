# F1-49 · إصلاح h1 المكرر في صفحة الكتاب (نطاق loading.tsx)

Status: Done
Depends on: F1-42
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** صفحة `/books/[slug]` تطلع بـ h1 واحد في الـ HTML الخام. `(site)/books/loading.tsx` بيغطي المسارات الفرعية كمان وبيحط h1 هيكل «المتجر» قبل h1 الكتاب، وده بيخالف قاعدة AGENTS.md رقم 8 (من غير loading.tsx على مسار التفاصيل).

**بيعتمد على:** مهمة 42.

**اللي هيتنفذ:**

1. تحديد الحل الأقل مخاطرة (مثلاً route group لقائمة الكتب بحيث loading.tsx ما يغطيش `[slug]`) مع تبرير.
2. تنفيذه بدون تغيير سلوك القائمة، وتحديث الاختبارات والـ imports.
3. اختبار يمسك h1 واحد في HTML الصفحة الخام لـ `/books/[slug]` (وفي 404 الكتاب).

**خارج المهمة:** مهمة 50.

**المراجع:** مهمة 42، AGENTS.md قاعدة 8.

## Implemented

- Store `page.tsx`, `loading.tsx`, `page.test.tsx` moved into the `(list)` route group so the store skeleton no longer wraps `/books/[slug]`.

## Where

- `src/app/(site)/books/(list)/loading.tsx` — store-only skeleton
- `src/app/(site)/books/(list)/page.tsx` — store route
- `e2e/raw-html.spec.ts` — raw HTML h1 checks

## Acceptance

- [x] h1 واحد في الـ HTML الخام للكتاب — evidence: `e2e/raw-html.spec.ts`; real-book check now in `e2e/real-seo.spec.ts` (F1-59)
- [x] `/books` لسه بيعرض الهيكل أثناء التحميل — evidence: `src/app/(site)/books/(list)/loading.tsx`
- [x] الاختبارات و`pnpm build` خضر — evidence: Notion result 2026-11-15

## Notes

- Old name (Notion): مفيش (عيب اتلاقى في مهمة 42)
- Defect found in F1-42.

Notion record:

**النتيجة (2026-11-15):** التشخيص اتأكد: `(site)/books/loading.tsx` كان بيغطي `[slug]` وبيطلّع h1 «المتجر» قبل h1 الكتاب. **الحل المختار:** نقل `page.tsx` و`loading.tsx` و`page.test.tsx` لـ route group اسمه `(list)` جوه `books/`؛ الـ URL `/books` ما اتغيّرش و`[slug]` بقى برّه الـ group، فمحتجناش Suspense بديل. **المقايضة:** الـ HTML الخام لـ `/books` لسه فيه h1 اتنين (الـ skeleton + القائمة) وده مقصود. **القياس:** كتاب حقيقي (`demo-book-030-morning-star`) بقى فيه h1 واحد بدل اتنين. اختبار جديد بيقرا الـ HTML الخام: `e2e/raw-html.spec.ts` (48 ✅ على 3 ملفات وكل المقاسات). جدول المسارات مطابق لمهمة 40 من غير ƒ جديدة على صفحات عامة. typecheck وlint وformat:check و956 اختبار خضر. **تنبيه (اتفتحت مهمة 51):** 404 الكتاب غير الموجود لسه بيرجّع الـ shell الفاضي.

## Bugs

None recorded.
