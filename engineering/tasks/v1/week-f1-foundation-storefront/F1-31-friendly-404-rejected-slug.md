# F1-31 · صفحة 404 ودّية للـ slug المرفوض

Status: Done
Depends on: F1-29
Track: Wave 7 · Codex · صغيرة

## Required

**الهدف:** الحارس يعرض 404 عربي RTL مش شاشة بيضاء.

**بيعتمد على:** T0

**اللي هيتنفذ:**

1. الحارس بيعمل `NextResponse.rewrite` لـ `src/app/invalid-segment/page.tsx` (بيستدعي `notFound()`)، بـ `cache-control: no-store` و`x-robots-tag: noindex`.
2. عنوان `not-found` بقى h1 مرئي.
3. الـ e2e بيفحص h1 واحد وRTL في كل حالات الرفض.

## Implemented

- Rejected slug → rewrite to `/invalid-segment`, which re-exports the site 404 (Arabic body later fixed by F1-50).

## Where

- `src/app/invalid-segment/page.tsx` — re-exports NotFound
- `src/proxy.ts` — rewrite with status 404
- `src/proxy.test.ts` — tests

## Acceptance

- [x] الاختبارات وaxe، وحالة 404 فعلية بـ `curl -i` على `next start` — evidence: `src/proxy.test.ts`; curl result in F1-43

## Notes

- Old name (Notion): T0c.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `a5316c5`). الجولة الأولى: 111 ✅ و18 ❌ (axe `page-has-heading-one`)، وبعد إصلاح الـ h1: `book.spec.ts` 21 ✅، والـ unit 501، والـ e2e الكامل 129 ✅ و42 skipped وصفر فشل. **ناقص قبل الإقفال النهائي:** قياس `curl -i --path-as-is` على `next start` للمسارات `/books/a%2Fb` و`/books/a%5Cb` و`/books/%E0%A4%A` وslug بطول 351 (404 وجسم عربي، والمشوّه يجوز 400 من Next).

## Bugs

None recorded.
