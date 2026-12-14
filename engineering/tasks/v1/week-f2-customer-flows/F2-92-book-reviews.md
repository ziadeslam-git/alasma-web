# F2-92 · التقييمات

Status: Done Depends on: F2-2 Track: 🩷 E · ميزات العميل

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الاسم القديم:** F2.9

**الهدف:** قائمة تقييمات معتمدة ونموذج تقييم في صفحة الكتاب.

**بيعتمد على:** مهمة 2 وWeek 5 · **بيكلم:** `/books/{id}/reviews`.

**مكان التنفيذ:** صفحة الكتاب · endpoint: `/books/{id}/reviews` · الاسم القديم: F2.9 (كان مهمة 17). ملاحظة: الحجز للأدمن بس (قرار 9).

**اللي اتنفذ:** قائمة مع ملخص التقييم، ونموذج نجوم وتعليق، وبعد الإرسال «بانتظار الاعتماد»، والضيف يتحوّل للتسجيل.

**بوابة القبول:** التقييم يظهر بعد الاعتماد فقط. ملاحظة: الحجز للأدمن بس.

## Implemented

- `BookReviews` في صفحة الكتاب: قائمة معتمدة (`GET /books/{slug}/reviews`) و`RatingBars`، ونموذج نجوم وتعليق (`POST /books/{id}/reviews`) بعده «بانتظار الاعتماد»، والضيف للتسجيل.
- `reviews-section` live، و`review-sort` و`review-distribution` soon.

## Where

- `src/modules/reviews/api/reviews-api.ts`
- `src/modules/reviews/components/book-reviews.tsx` · `reviews-list.tsx` · `rating-bars.tsx` · `review-form-modal.tsx` · `write-review.tsx` · `reviews-sort.tsx`
- `src/modules/reviews/components/reviews-section.test.tsx` · `review-form-modal.test.tsx` · `api/reviews-api.test.ts` · `reviews-network.test.ts` — الاختبارات

## Acceptance

- [x] التقييم يظهر بعد الاعتماد فقط — evidence: `reviews-section.test.tsx`

## Notes

مفتاح `review-title` المذكور في Notion مش موجود في `src/shared/config/features.ts` (not found in code at 3e4c54d).

**النتيجة (2026-11-22):** قائمة التقييمات المعتمدة مع ملخص التقييم ونموذج تقييم بنجوم وتعليق في صفحة الكتاب، وبعد الإرسال «بانتظار الاعتماد»، والضيف يتحوّل للتسجيل. `reviews-section` live، و`review-title` و`review-sort` soon (مفيش API). 21 مسار، 1310 اختبار / 173 ملف.

**النتيجة (2026-11-22) ✅:** `reviews-section` live، و`review-title` و`review-sort` soon (مفيش API). 21 مسار، 1310 اختبار / 173 ملف.

## Bugs

None recorded.
