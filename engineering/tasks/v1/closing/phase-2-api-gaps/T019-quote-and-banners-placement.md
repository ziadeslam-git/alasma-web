# T019 · مكان اقتباس اليوم والبانرات في الرئيسية (FE-6 · FE-7 من تسليم 12-13)

Status: Done Depends on: —

## What

From the plan, "✅ فرونت FE-5 لـ FE-8 (2026-12-13)": FE-6 وFE-7: اقتباس اليوم وبانرات الرئيسية متوصلين. الفريم
مفيهوش مكان ليهم (ملاحظة Design Coverage Audit)، فالمكان مؤقت: البانرات تحت الـ hero، والاقتباس قبل «اختيارات فريق
الأسمى». محتاج موافقة Ziad على المكان.
🔵 (2026-12-13) بعد مراجعة Ziad: البانرات واقتباس اليوم متوصلين بالـ API لكن رجعوا `soon` (مخفيين) لحد ما يبقى ليهم
تصميم.
2026-12-14: ✅ «اقتباس اليوم» ظاهر في الرئيسية، وله رابط في قائمة الموقع وقائمة الموبايل.

## Why

Both are wired to the API; only the banners still have no approved place.

## How

Already in place at a693eae: the quote of the day is `live` (`home-quote-of-day.tsx`, header link). Banners are
wired (`home-banners.tsx`, button text and safe links tested in `home-view.test.tsx`) and `soon`.

After Q1: place the banners, flip `home-banners`, screens at 390 and 1280.

## Acceptance Criteria

- [x] The quote of the day shows in the approved place — evidence: `features.ts` `home-quotes: live`.
- [x] The banners show under the hero. Evidence: `home-view.tsx`, `features.ts` `home-banners: live` (a88391c). Real-API run by the owner still pending.

## Blockers

None.

## Open Questions

- Q1: Where do the banners go on the home page, or do they wait for a design? -> Answer: under the hero (Ziad, 2026-12-14)

## Bugs

None recorded.
