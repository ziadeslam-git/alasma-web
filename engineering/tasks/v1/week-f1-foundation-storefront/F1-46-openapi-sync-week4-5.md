# F1-46 · مزامنة الـ OpenAPI مع الباك إند (Week 4 و5) وتصحيح الأنواع والاختبارات

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** تحديث `openapi.json` و`schema.d.ts` من الباك إند، وتصحيح الأنواع والاختبارات بدون تغيير سلوك أي صفحة.

**بيعتمد على:** مزامنة `pnpm api:sync` (تمت).

**اللي اتنفذ:**

1. تأكيد إن 16 خطأ من أصل 41 كانوا من `.next/types` القديمة، واختفوا بعد مسح `.next`.
2. إضافة `ratingCount` و`bookCount` و`events` للفيكستشرز والاختبارات (13 ملف).
3. تضييق props الـ `CategoryNav` إلى `CategoryNavNode` (Pick من id وslug وname + children) لأنه مش بيعرض `bookCount`.
4. استثناء لمرة واحدة بموافقة Ziad: إضافة `"events": []` لعينة `sitemap-trimmed-3.json` (تتعاد تسجيلها في موجة إقفال V1).

**خارج المهمة:** أي ميزة جديدة، إضافة events للـ sitemap الحقيقي (مفيش صفحة أحداث لسه)، build والـ e2e.

**المراجع:** openapi.json الجديد، صفحات الباك إند Week 4 و5.

## Implemented

- Fixtures and tests updated for `ratingCount`, `bookCount`, `events`; `CategoryNav` props narrowed to `CategoryNavNode` (Pick of id, slug, name + children).

## Where

- `src/modules/catalog/components/category-nav.tsx` — `CategoryNavNode`
- `src/shared/lib/api/openapi.json` — synced contract
- `src/shared/lib/api/schema.d.ts` — types
- `src/test/fixtures/api-samples` — samples incl. sitemap

## Acceptance

- [x] typecheck = 0 أخطاء، lint وtest خضرا — evidence: Notion result (typecheck 41 → 25 → 0; 956 tests)

## Notes

- Old name (Notion): مفيش (بطاقة جديدة)
- New card (no old code).
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** commit `e9640db` (17 ملف، pushed). typecheck: 41 ← 25 ← 0. lint ✅. test: 956 من 956 (132 ملف). pnpm build لم يتشغّل (مهمة 40).

**قرارات:** (1) رقم 46 بدل تعديل بطاقة قديمة مقفولة. (2) تضييق نوع `CategoryNav` بدل جعل `bookCount` اختياري، لأنه مش بيستخدمه ومبنخفيش فجوة عقد. (3) `events` مش بتتضاف للـ sitemap لأن صفحة الأحداث «قريباً».

**طلب للباك إند (أولوية متوسطة، مش مانع):** إضافة `bookCount` (int32) إلى `CategorySummaryDto` (`children` و`breadcrumb` في `CategoryDetailsDto`)، أو إرجاع `CategoryNodeDto` للأطفال، وده يوفّر كمان `imageUrl` اللي بيتثبّت `null` في صفحة التصنيف.

## Bugs

None recorded.
