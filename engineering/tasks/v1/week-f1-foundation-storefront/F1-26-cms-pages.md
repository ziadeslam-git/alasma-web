# F1-26 · صفحات المحتوى (CMS)

Status: Done
Depends on: F1-10
Track: Wave 6 · Codex (B1، الحزمة C) · متوسطة

## Required

**الهدف:** الصفحات الثابتة الثمانية.

**بيعتمد على:** F1.8a

**اللي هيتنفذ:**

1. `src/modules/pages`: 8 مفاتيح (`about` و`contact` و`privacy-policy` و`terms` و`shipping-policy` و`return-policy` و`payment-methods` و`faq`) بـ `^[a-z0-9-]+$` وحد 50.
2. جلب `GET /pages/{key}` بوسم `pages` وبوصفة قرار 10، والعنوان والـ breadcrumb من الـ API.
3. **عرض الجسم (مؤقت):** لو النص مفيهوش `<` يتعرض فقرات (`plain-body.ts`)، وغير كده يتأجّل (EmptyState).
4. روابط الفوتر والهيدر والتسجيل بقت live (`static-pages`).

**خارج المهمة:** عرض HTML (مهمة CMS-HTML).

## Implemented

- `/pages/[key]` (revalidate 3600); page key validation; `getPage`; plain-text body rendering (`plain-body.ts`), later HTML via F1-37; `PageView`, `PolicyPage`, `AboutPage`, `PolicyNav`.

## Where

- `src/app/(site)/pages/[key]/page.tsx` — route (+ test)
- `src/modules/pages/page-key.ts` — key rules (+ test)
- `src/modules/pages/api/get-page.ts` — data (+ test)
- `src/modules/pages/plain-body.ts` — plain body (+ test)
- `src/modules/pages/components/page-view.tsx` — view (+ test)
- `src/app/(dev)/dev/page-cms/page.tsx` — preview with fixtures
- `e2e/pages.spec.ts` — e2e
- `e2e/pages-dev.spec.ts` — e2e

## Acceptance

- [x] الاختبارات وaxe وe2e (`/dev/page-cms`) — evidence: `page-view.test.tsx`, `e2e/pages-dev.spec.ts`

## Notes

- Old name (Notion): F1.16a.

Notion record:

**النتيجة:** اتنفذت جزئياً. الباك إند أكد (2026-11-03): `body` هو **HTML منقّى بـ Ganss.Xss 9.2.1039**. المسموح: p وbr وhr وh1 إلى h4 وul وol وli وstrong وb وem وi وu وblockquote وa وtable وthead وtbody وtr وth وtd؛ السمات: href وtitle على a فقط، وdir وlang على أي وسم؛ الروابط http وhttps وmailto وtel فقط؛ الخارجية بتاخد `rel="noopener noreferrer"`. عينات الباك إند للصفحات الثمانية فيها نص عادي حالياً. الصفحات الحقيقية المكتوبة بـ HTML هتظهر فاضية لحد CMS-HTML (Wave 7).

## Bugs

None recorded.
