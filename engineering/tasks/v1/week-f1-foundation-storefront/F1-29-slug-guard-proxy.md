# F1-29 · حارس الـ slug والـ proxy وفصل المشابهة

Status: Done
Depends on: F1-22
Track: Wave 7 · Codex · متوسطة

## Required

**الهدف:** أي slug مشوّه أو طويل يتقفل قبل ما يوصل لـ ISR أو للـ API.

**بيعتمد على:** F1.14a

**اللي هيتنفذ:**

1. `src/shared/lib/routing/segment-guard.ts` و`src/proxy.ts`: حارس لـ `/books/:slug` و`/authors/:slug` و`/categories/:slug` و`/pages/:key` (الأسقف في قرار 7، ورفض `/` و`\` بعد فك الترميز).
2. فصل `RelatedBooks` في ملف واختبار مستقل.
3. تعديل `book.spec.ts` لحالات الرفض.

**خارج المهمة:** شكل صفحة الـ 404 (T0c).

## Implemented

- Segment caps: book 350, author 200, category 200, page key 50 with `^[a-z0-9-]+$` (event 350 added later); reject `/` and `\` after decoding.
- `proxy.ts` matches `/books/:slug`, `/authors/:slug`, `/categories/:slug`, `/events/:slug`, `/pages/:key` and rewrites rejected segments to `/invalid-segment` with status 404, `no-store`, `x-robots-tag: noindex`.

## Where

- `src/shared/lib/routing/segment-guard.ts` — caps and checks (+ test)
- `src/proxy.ts` — request proxy
- `src/proxy.test.ts` — proxy tests
- `src/app/invalid-segment/page.tsx` — 404 target

## Acceptance

- [x] الاختبارات خضرا وحالات الرفض بترجّع 404 أو 400 — evidence: `segment-guard.test.ts`, `src/proxy.test.ts`

## Notes

- Old name (Notion): T0.

Notion record:

**النتيجة:** اتنفذت واتعملها commit (hash من `git log`). انحراف مقبول وقتها: assertions الـ h1 وdir وaxe اتشالت من حالات الرفض لأن الاستجابة كانت نصية فاضية (رجعت في T0c). **خطر مفتوح (مش مقاس):** كتابة ملف كاش ISR باسم slug قريب من 255 حرف (أو مسار فوق 260 على Windows)؛ الإنتاج على Vercel غالباً مش متأثر، ويتقاس وقت النشر.

## Bugs

None recorded.
