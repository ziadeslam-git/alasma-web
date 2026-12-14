# F1-19 · الصفحة الرئيسية

Status: Done
Depends on: F1-10, F1-15
Track: Wave 6 · Antigravity (Gemini 4 Argon) · كبيرة

## Required

**الهدف:** الصفحة الرئيسية ببيانات حقيقية وISR.

**بيعتمد على:** F1.8a وF1.11a

**اللي هيتنفذ:**

1. `getHomeData()`: `GET /books/featured` و`GET /books/new-arrivals` و`GET /categories` بالتوازي بـ `Promise.allSettled`، وحالة `ok` أو `empty` أو `error` مستقلة لكل قسم.
2. `HomeView` (Server Components بالكامل في `src/modules/home/`): `<main>` و`<h1>` واحد، الهيرو بنص ثابت وCTA المتجر، والأقسام (التصنيفات والجديدة والمميزة) حقيقية.
3. باقي الأقسام (كتاب الشهر، الفعاليات، اختيار المحرر، الأكثر رواجاً، اختيارات الفريق، البنرات، الاقتباسات، النشرة) Soon عبر `FeatureGate`، من غير بيانات وهمية.
4. ISR كل 300 ثانية. من غير نداء `/feature-flags` (T7).

**خارج المهمة:** الأقسام Soon.

## Implemented

- `/` with `revalidate = 300`; `getHomeData` uses `Promise.allSettled` with per-section status `ok | empty | error` (featured, new arrivals, categories; events, best sellers, banners and quote of the day added in later weeks).
- `HomeView` sections: manifesto hero, shelves, categories, showcase, Soon sections.

## Where

- `src/app/(site)/page.tsx` — home route
- `src/modules/home/api/get-home-data.ts` — data (+ test)
- `src/modules/home/components/home-view.tsx` — view (+ test)
- `src/modules/home/components/manifesto-hero.tsx` — hero
- `src/modules/home/components/home-books-shelf.tsx` — shelves
- `src/modules/home/components/home-categories-section.tsx` — categories
- `src/modules/home/components/home-soon-sections.tsx` — Soon sections
- `src/app/(dev)/dev/home/page.tsx` — preview
- `e2e/home-dev.spec.ts` — e2e
- `e2e/home-layout.spec.ts` — layout e2e

## Acceptance

- [x] الاختبارات وaxe وe2e على 360 و768 و1280 ولقطات — evidence: `home-view.test.tsx`, `e2e/home-dev.spec.ts`, `e2e/home-layout.spec.ts`

## Notes

- Old name (Notion): F1.12.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `a50eaf7`). حسب تقرير الوكيل: 418 اختبار في 59 ملف، وPlaywright 9 ✅ على المقاسات الثلاثة، ولقطات في `test-results/home-visual/`، و`testTimeout: 15000`. **ISR:** عند فشل endpoint أثناء إعادة التحقق بيتعرض EmptyState للقسم المعطوب ويتخزّن 300 ثانية (trade-off مقصود لاستقلال الأقسام ونجاح البناء من غير API). **للنشر:** الـ build من غير API بيطلّع الرئيسية بحالات الخطأ، فالـ API لازم يكون متاح وقت الـ build وإلا الصفحة تفضل فاضية لحد أول revalidate. **لسه ما اتفحصتش ببيانات حقيقية** (الاختبار بكرة على الـ API المعزول).

## Bugs

None recorded.
