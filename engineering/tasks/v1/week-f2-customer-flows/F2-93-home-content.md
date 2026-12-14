# F2-93 · محتوى الرئيسية (بانرات واقتباسات وفعاليات ونشرة)

Status: Done Depends on: — Track: 🩷 E · ميزات العميل

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** عرض محتوى الرئيسية الحقيقي المتسلّم.

**مكان التنفيذ:** الصفحة الرئيسية (لا تفاصيل مكتوبة أكثر في الصفحة).

**بيأثر على:** الصفحة الرئيسية والفوتر. **الخطوات:** ما اتسجّلتش في الصفحة وقت التنفيذ (اتحددت من الـ OpenAPI ومفاتيح `features.ts`).

## Implemented

- `getHomeData`: `GET /banners` و`/books/best-sellers` و`/books/featured` و`/books/new-arrivals` و`/categories` و`/events` و`/quotes/today`.
- كارت الحدث القادم داخل `HomeShowcaseSection` (`home-event-card` live)، ونموذج النشرة في الفوتر (`POST` subscribe، `home-newsletter` live)، وصفحة إلغاء الاشتراك.
- `HomeBanners` خلف `home-banners` (soon).

## Where

- `src/modules/home/api/get-home-data.ts`
- `src/modules/home/components/home-showcase-section.tsx` · `home-banners.tsx` · `home-quote-of-day.tsx`
- `src/modules/newsletter/api/newsletter-api.ts` · `components/newsletter-form.tsx` · `unsubscribe-view.tsx`
- `src/modules/home/api/get-home-data.test.ts` · `components/home-view.test.tsx` · `src/modules/newsletter/components/newsletter-form.test.tsx` · `unsubscribe-view.test.tsx` — الاختبارات

## Acceptance

- [x] محتوى الرئيسية من الـ API والباقي «قريباً» — evidence: `home-view.test.tsx`, `src/shared/config/features.ts`

## Notes

اتغيّر لاحقاً: `home-quotes` بقى live (قرار المالك، `HomeQuoteOfDay`)، و`home-book-of-month` live بأكثر كتاب مبيعاً (commit 3e4c54d). شكل الرئيسية اتنقل من الفريم في F3-57.

**النتيجة (2026-11-22):** كارت الحدث القادم في الرئيسية ونموذج النشرة في الفوتر اشتغلوا، `home-event-card` و`home-newsletter` live. البانرات والاقتباسات فضلوا soon لأنهم مش في التصميم. 1319 اختبار.

**النتيجة (2026-11-22) ✅:** كارت الحدث القادم في الرئيسية ونموذج النشرة في الفوتر، `home-event-card` و`home-newsletter` live. البانرات والاقتباسات فضلوا soon لأنهم مش في التصميم. 1319 اختبار.

## Bugs

None recorded.
