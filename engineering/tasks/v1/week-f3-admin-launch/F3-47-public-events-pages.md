# F3-47 · صفحة الفعاليات العامة

Status: Done Depends on: F3-29 Track: ➕ متابعات بعد J

## Required

صفحتي `/events` و`/events/{slug}` من الفريمين، ورابط «الأحداث» في النافبار، وروابطها في الـ sitemap.

## Implemented

- `/events` (`EventsView`) و`/events/{slug}` (`EventDetailsView` و`ShareButton`) من `events-api.ts`.
- رابط «الأحداث» في الهيدر (`home-events`)، و`/events` في الـ sitemap لما فيه فعاليات، و`/events/:slug` في matcher الـ proxy.

## Where

- `src/app/(site)/events/page.tsx` · `[slug]/page.tsx`
- `src/modules/events/api/events-api.ts` · `components/events-view.tsx` · `event-details-view.tsx` · `share-button.tsx`
- `src/modules/seo-site/sitemap.ts` · `src/proxy.ts`
- `src/modules/events/components/events.test.tsx` — الاختبارات

## Acceptance

- [x] الصفحتين والرابط والـ sitemap — evidence: `events.test.tsx`, `sitemap.ts`

## Notes

النتيجة (2026-12-07): البوابات والـ build نجحوا، 2222 اختبار نجح، e2e: 961 نجح و443 متخطي (الحقيقي ما اتشغلش). اتعمل لها commit (b759413).
ناقص في الـ API: نوع (حدث/خبر)، وكتاب مرتبط بالفعالية.

## Bugs

None recorded.
