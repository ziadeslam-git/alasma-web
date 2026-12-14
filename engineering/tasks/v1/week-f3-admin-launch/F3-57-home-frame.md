# F3-57 · تطبيق فريم الصفحة الرئيسية

Status: Done Depends on: — Track: ➕ متابعات بعد J

## Required

نقل `Main.dc.html` للصفحة الرئيسية منطقة بمنطقة. الأقسام اللي مالهاش API (كتاب الشهر، اختيار المحرر، اختيارات الفريق) باهتة بعلامة «قريباً».

## Implemented

- `HomeView`: `ManifestoHero` و`HomeShowcaseSection` (أول best seller وأول فعالية) و`HomeBanners` و`HomeCategoriesSection` و`HomeBooksShelf` (الجديد) و`HomeSoonSections` (`HomeQuoteOfDay` قبل الاختيارات، و`home-editor-pick` و`home-team-picks` soon).

## Where

- `src/modules/home/components/home-view.tsx` · `manifesto-hero.tsx` · `home-showcase-section.tsx` · `home-soon-sections.tsx` · `home-books-shelf.tsx` · `home-categories-section.tsx`
- `src/modules/home/components/home-view.test.tsx` — الاختبارات
- `e2e/home-dev.spec.ts` · `e2e/home-layout.spec.ts` — e2e

## Acceptance

- [x] الأقسام من غير API باهتة «قريباً» — evidence: `home-view.test.tsx`

## Notes

اتغيّر لاحقاً: كتاب الشهر بقى live بأكثر كتاب مبيعاً واقتباس اليوم live (commit 3e4c54d).

النتيجة (2026-12-07): format وtypecheck وlint وlint:css وapi:check نجحوا، 2240 اختبار نجح، specs الرئيسية وcatalog-polish: 60 نجح و132 متخطي (مقاسات تانية أو real-API). مقارنة جنب بعض على 390 و1280 اتشافت. الهيدر والفوتر المشتركين لسه مختلفين عن الفريم (اتحلّوا في مهمة 58). اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
