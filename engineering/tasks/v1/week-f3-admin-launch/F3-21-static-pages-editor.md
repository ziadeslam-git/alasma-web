# F3-21 · الصفحات الثابتة (السياسات)

Status: Done Depends on: F3-7 Track: 🔴 E · التسعير والشحن والإعدادات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** تعديل الصفحات الثمانية (من نحن، تواصل، الخصوصية، الشروط، الشحن، الاسترجاع، طرق الدفع، الأسئلة).

**العائد:** نصوص قانونية وتسويقية تتحدّث فوراً.

**بتعتمد على:** 7 · **بتكلّم:** `GET /admin/pages` · `GET/PUT /admin/pages/{key} {title, body}` · **بتأثر على:** الصفحات العامة (كاش ساعة).

**المدخلات:** `title` + `body` (HTML).

**المخرجات:** الصفحة المخزنة (key, title, body, updatedAt).

**الصلاحية:** `Pages.Manage` (يعمل حتى لو فلاج `Cms.StaticPages` مقفول).

**أماكن الملفات:** `src/app/(admin)/admin/pages/*` · `src/modules/admin-pages/*`.

**المعالجة:**

1. القايمة الثمانية بتاريخ آخر تعديل. التحرير في `RichHtmlField` + معاينة بنفس `cms-html.tsx`.
2. الـ body بيتنقّى في الباك ← بعد الحفظ نعرض النسخة المنقّاة (قد تختلف). نوضح للمالك.
3. بدون rowVersion ← تحذير "آخر كتابة تكسب".
4. ما نستعملش `dangerouslySetInnerHTML` في الأدمن غير في المعاينة المشتركة.

**الاختبارات:** MSW. اختبار إن الـ script بيتشال في المعاينة. اختبار تغيّر النص بعد التنقية.

**خارج المهمة:** إصدارات وتاريخ تعديلات.

**سكرينات:** القايمة، المحرر، 390.

## Implemented

- `/admin/pages`: قايمة (`GET /admin/pages`) ومحرر (`GET/PUT /admin/pages/{key}`) بـ `RichHtmlField` ومعاينة `CmsHtml`، وتنبيه لو التنقية غيّرت النص، وتحذير «آخر كتابة تكسب».

## Where

- `src/app/(admin)/admin/pages/`
- `src/modules/admin-pages/api/pages-api.ts` · `lib/page-rules.ts`
- `src/modules/admin-pages/components/pages-page.tsx` · `page-editor.tsx`
- `src/modules/admin-pages/components/admin-pages.test.tsx` — الاختبارات
- `e2e/admin-pages.spec.ts` — e2e

## Acceptance

- [x] MSW وشيل الـ script في المعاينة وتغيّر النص بعد التنقية — evidence: `admin-pages.test.tsx`

## Notes

**النتيجة (2026-12-01):** اتنفذت. قايمة الصفحات بتاريخ آخر تحديث ومحرر (عنوان + RichHtmlField) بمعاينة CmsHtml المشتركة، وبعد الحفظ بنعرض النسخة اللي الباك خزّنها ونبلّغ المالك لو اتغيّرت بالتنقية. تحذير "آخر كتابة تكسب" (مفيش rowVersion)، StickySaveBar فوق الشريط السفلي، تأكيد قبل تغيير الصفحة مع تعديلات غير محفوظة، والصلاحية Pages.Manage بس. اختبارات: 13 وحدة + 18 e2e. الكل أخضر (unit 1929 مرتين، e2e 704 ناجح).

## Bugs

None recorded.
