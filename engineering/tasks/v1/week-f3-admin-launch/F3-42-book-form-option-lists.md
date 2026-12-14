# F3-42 · قوايم الناشر والمؤلف في فورم الكتاب

Status: Done Depends on: F3-14 Track: ➕ متابعات بعد J

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** القوايم تعرض كل الناشرين والمؤلفين، مش بس اللي ليهم كتاب منشور.

## Implemented

- `listAuthorOptions` بيقرا كل صفحات `GET /admin/authors` (100 في الصفحة) ويرجع لـ `GET /authors/options` عند 403 (`unlessForbidden`).
- `listPublishers` بنفس الطريقة على `GET /admin/publishers` و`GET /publishers`.
- `listCategories` من `GET /categories` زي ما هي.

## Where

- `src/modules/admin-books/api/admin-book-form-api.ts`
- `e2e/admin-book-form.spec.ts` · `e2e/admin-stock.spec.ts` — e2e

## Acceptance

- [x] القوايم بتعرض كل الناشرين والمؤلفين — evidence: `admin-book-form-api.ts`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `/admin/authors/options` و`/admin/publishers/options` و`/admin/categories/options` في `book-request-submit-api.ts` (طلب الباك «endpoint خيارات» اتسلّم).

**النتيجة (2026-12-07):** القوايم من `GET /admin/publishers` و`/admin/authors` بكل الصفحات (100 في الصفحة). موظف من غير صلاحية القوايم دي (403) بيرجع للقوايم العامة. الأقسام زي ما هي (مش بتتفلتر بالكتب). 2206 اختبار نجحوا، e2e بتاع الكتب والمخزون 48 نجح، لقطات 390 و1280 اتشافت. اتعمل لها commit (main مساوي origin). طلب باك: endpoint خيارات لفورم الكتاب.

## Bugs

None recorded.
