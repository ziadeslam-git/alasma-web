# T003 · مراجعة فلاجات الرئيسية والفعاليات (F-A3)

Status: Done Depends on: — Track: V1 closing · المرحلة A

## Required

From the plan, المرحلة A, row F-A3:

- What: مراجعة `home-banners` و`home-quotes` و`where-to-find` و`event-register`.
- Why: الباك سلّم Week 5 والفلاجات soon.
- How: لكل واحد: لو endpoint عام موجود يتربط، غير كده يفضل soon.
- Location: features.ts + home.
- Validation: unit + لقطات الرئيسية.

Later in the plan: "FE-6 وFE-7: اقتباس اليوم وبانرات الرئيسية متوصلين ... 🔵 (2026-12-13) بعد مراجعة Ziad: البانرات
واقتباس اليوم متوصلين بالـ API لكن رجعوا `soon` (مخفيين) لحد ما يبقى ليهم تصميم." and "2026-12-14: ✅ «اقتباس
اليوم» ظاهر في الرئيسية، وله رابط في قائمة الموقع وقائمة الموبايل."

## Implemented

| Flag             | Endpoint                  | State at 3e4c54d                                          |
| ---------------- | ------------------------- | --------------------------------------------------------- |
| `home-quotes`    | `GET /quotes/today`       | `live`: home section and header link (owner decision)     |
| `home-banners`   | `GET /banners?placement=` | `soon`: wired, hidden until the design has a place (T019) |
| `where-to-find`  | none                      | `soon`: "no page yet"                                     |
| `event-register` | none                      | `soon`: "the API has no registration endpoint"            |

## Where

- `src/shared/config/features.ts` — the four entries and their reasons.
- `src/modules/home/components/home-quote-of-day.tsx`, `home-banners.tsx`, `home-view.tsx`.
- `src/modules/home/components/home-view.test.tsx` — `describe('HomeView banners and quote of the day')`: "renders
  nothing for them when the API has none", "links a banner only to a safe address and shows its button text", "shows
  the quote with its speaker and the book link".

## Acceptance

- [x] Each flag is wired where a public endpoint exists, otherwise kept `soon` — evidence: `features.ts`.
- [x] Unit — evidence: `home-view.test.tsx`.
- [ ] Home screenshots — not checked in this review.

## Notes

The banners placement stays open in T019. "Where to find the books" needs a backend endpoint (T038).

## Bugs

None recorded.
