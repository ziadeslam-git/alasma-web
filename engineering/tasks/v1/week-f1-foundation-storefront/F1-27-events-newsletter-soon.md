# F1-27 · الفعاليات والنشرة («قريباً»)

Status: Done
Depends on: F1-10
Track: Wave 6 · Antigravity (ضمن F1.12) · صغيرة

## Required

**الهدف:** عناصر التصميم اللي الباك إند بتاعها Week 5 تفضل ظاهرة مطفية.

**بيعتمد على:** F1.8a

**اللي هيتنفذ:** أقسام الرئيسية (الفعاليات والنشرة والبنرات والاقتباسات وكتاب الشهر واختيار المحرر والأكثر رواجاً واختيارات الفريق) بـ `FeatureGate` من غير بيانات وهمية ولا نداء API.

## Implemented

- Home and footer Soon sections behind `FeatureGate` with no data and no API call (events, newsletter, banners, quotes, book of the month, editor pick, most popular, team picks).

## Where

- `src/modules/home/components/home-soon-sections.tsx` — Soon sections
- `src/shared/layout/site-footer/site-footer.tsx` — newsletter gate `home-newsletter`
- `src/shared/config/features.ts` — feature keys

## Acceptance

- [x] عناصر Soon خاملة وبعلامة «قريباً» (اختبار) — evidence: `home-view.test.tsx`, `soon.test.tsx`

## Notes

- Old name (Notion): F1.16b.
- Done inside F1-19 (old F1.12). Later weeks made several of these live (at HEAD `home-events`, `home-event-card`, `home-newsletter` are `live`, with `src/modules/events` and `src/modules/newsletter`). F1-76 set editor pick and team picks to hide; at HEAD `home-soon-sections.tsx` shows them with a badge again.

Notion record:

**النتيجة:** اتنفذت ضمن F1.12. تتحوّل لشاشات حقيقية وقت تسليم Week 5.

## Bugs

None recorded.
