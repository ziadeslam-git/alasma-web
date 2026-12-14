# F1-22 · صفحة الكتاب (المحتوى والحالات)

Status: Done
Depends on: F1-19
Track: Wave 6 · Antigravity ثم Codex · كبيرة

## Required

**الهدف:** صفحة الكتاب بالبيانات والصور والحالات، بـ ISR.

**بيعتمد على:** F1.12

**اللي هيتنفذ:**

1. `BookDetailsView`: البيانات والصور والمؤلفون (المترجم يظهر) ونبذة الناشر لغير الأسمى وحالة المخزون (متاح وقليل ونفد). نسخة واحدة مطبوعة، والإلكتروني Soon. الوصف نص عادي (`white-space: pre-line`).
2. وصفة التفاصيل (قرار 10): من غير `loading.tsx`، `generateStaticParams` = `[]`، `revalidate = 600`، 404 و400 = `notFound()`، 5xx = throw، سقف slug 350.
3. المشابهة (`GET /books/{slug}/related`، حتى 12) في مكوّن async خاص جوه Suspense.
4. `formatMoney`: صحيح من غير كسور، وكسر خانتين، وغير الصالح `—`.
5. `/dev/book` للمعاينة.

**خارج المهمة:** metadata وJSON-LD (F1.14b).

## Implemented

- `/books/[slug]`: `revalidate = 600`, `generateStaticParams` returns `[]` (ISR on demand), `normalizeBookSlug`, `notFound()` on 404/400, JSON-LD Book + BreadcrumbList, Suspense sections (related books, reviews, author works, bundle).
- `getBook` (tag `books`), `getRelatedBooks`; `BookDetailsView`, `BookDetailsCover`, `PurchaseControls` (`buy-now` feature).

## Where

- `src/app/(site)/books/[slug]/page.tsx` — route (+ test)
- `src/app/(site)/books/[slug]/related-books.tsx` — related (+ test)
- `src/modules/catalog/api/get-book.ts` — data (+ test)
- `src/modules/catalog/url/normalize-book-slug.ts` — slug normalising (+ test)
- `src/modules/catalog/components/book-details-view.tsx` — view (+ test)
- `src/modules/catalog/components/book-details-cover.tsx` — cover (+ test)
- `src/modules/catalog/components/purchase-controls.tsx` — purchase controls
- `src/app/(dev)/dev/book/page.tsx` — preview
- `e2e/book.spec.ts` — e2e
- `e2e/book-dev.spec.ts` — e2e
- `e2e/book-layout.spec.ts` — layout e2e

## Acceptance

- [x] الاختبارات وaxe وe2e، و`/books/[slug]` يظهر `●` في الـ build — evidence: `page.test.tsx`, `e2e/book.spec.ts`; ISR config in the route

## Notes

- Old name (Notion): F1.14a.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت. الجولة الأولى: 483 من 484 (اختبار `RelatedBooks` async في jsdom، اتصلح بفصله في T0)، و`book-dev.spec.ts` 6 من 6، لكن `book.spec.ts` فشل (slug من 351 حرف رجّع 200 بدل 404: soft 404 بسبب `loading.tsx`). F1.14a-fix: شيل `loading.tsx` وأضاف `generateStaticParams`؛ حالة الاختبار المشوّه الصح `%E0%A4%A` (Next بيرد 400 قبل كودنا، فنقبل 400 أو 404 ونرفض 200 و500) و`%252` في الـ unit فقط. الافتراضي `127.0.0.1` بدل `localhost` بعد `ECONNREFUSED ::1:5198`. الـ build بيعرض `● /books/[slug]`. **متابعات:** فحص «rating row» (مفيهوش أرقام تقييم وهمية)، و`/book-cover.jpg` بيرجّع 404 في لوج الـ e2e (مسار في fixtures الـ dev). commit F1.14a وT0 اتعملوا قبل `ee0d90e` (الـ hash من `git log`).

## Bugs

None recorded.
