# F3-29 · الاقتباسات والفعاليات

Status: Done Depends on: F3-7, F3-6 Track: ⚫ H · المحتوى والتفاعل (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** إدارة اقتباس اليوم والفعاليات والأخبار.

**العائد:** محتوى حي في الموقع.

**بتعتمد على:** 7 و6 · **بتكلّم:** CRUD `/admin/quotes` · CRUD `/admin/events` (multipart + صورة) · **بتأثر على:** الرئيسية وصفحات الفعاليات وSitemap.

**المدخلات:** اقتباس: `{text ≤ 1000, bookId?, authorId?, isActive, displayDate?}`. فعالية: العنوان، الوصف (HTML ≤ 20000)، المكان، `startsAt/endsAt`، ملخص، صورة، الحالة.

**المخرجات:** القوايم والتفاصيل. الحذف Hard.

**الصلاحية:** `Content.Manage` + `Marketing.Quotes` / `Marketing.Events`.

**المعالجة:** 422 `quote_reference_not_found` `quote_text_invalid`، 409 `events_slug_taken`، 422 `events_dates_invalid`. الوصف HTML يتنقّى. الاقتباس: `displayDate` = اليوم يكسب. الفلتر `?isActive`.

**الاختبارات:** MSW. التواريخ.

**خارج المهمة:** جدولة تلقائية.

**سكرينات:** قايمتين وفورمين، 390.

## Implemented

- `/admin/quotes`: CRUD `/admin/quotes`.
- `/admin/events`: CRUD `/admin/events` multipart بصورة.

## Where

- `src/app/(admin)/admin/quotes/` · `events/`
- `src/modules/admin-quotes/api/quotes-api.ts` · `components/admin-quotes-page.tsx` · `quote-form.tsx`
- `src/modules/admin-events/api/events-api.ts` · `components/admin-events-page.tsx` · `event-form.tsx` · `lib/event-form.ts`
- `src/modules/admin-quotes/components/admin-quotes.test.tsx` · `src/modules/admin-events/components/admin-events.test.tsx` · `lib/event-form.test.ts` — الاختبارات
- `e2e/admin-quotes.spec.ts` · `e2e/admin-events.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-quotes.test.tsx`, `admin-events.test.tsx`

## Notes

**النتيجة (2026-12-04):** اتبنت /admin/quotes (تحت الكتب) و/admin/events (تحت المحتوى) كنسخة من فريمي AdmQuotes وAdmEvents: قايمة + لوحة جانبية للإضافة والتعديل، حذف نهائي بتأكيد، حالات تحميل وفاضي وخطأ ومنع صلاحية (Content.Manage). الأحداث multipart والوصف بيتحمّل من GET /admin/events/{id}. اللي مش في الـ API اتعطّل «قريباً»: نوع «خبر» ورقم الصفحة. حالة الحدث (قادم/منشور/مسودة) محسوبة من isActive وstartsAt. زرار «ظاهر/منشور» مضاف لأن الفريم مفيهوش طريقة للإخفاء. صورة الحدث وendsAt وdisplayDate مش في الفريم فاتحفظت زي ما هي. 2061 unit passed، e2e الكامل 815 passed (433 متخطّاة real-API) وe2e الصفحتين 36 من 36. السكرينات في scratchpad/shots29.

## Bugs

None recorded.
