# F1-30 · صور التطوير (picsum)

Status: Done
Depends on: —
Track: Wave 7 · Codex · صغيرة

## Required

**الهدف:** أغلفة بيانات التطوير تظهر من غير فتح سطح الإنتاج.

**اللي هيتنفذ:** `src/shared/config/dev-image-hosts.ts` بيرجّع `picsum.photos` و`fastly.picsum.photos` في `images.remotePatterns` وفي CSP `img-src` بوضع التطوير بس، وقوائم فاضية في الإنتاج (+ اختبار).

## Implemented

- `DEV_IMAGE_HOSTS` (`picsum.photos`, `fastly.picsum.photos`) added to image remote patterns only outside production.

## Where

- `src/shared/config/dev-image-hosts.ts` — dev-only hosts
- `src/shared/config/dev-image-hosts.test.ts` — production exclusion test
- `next.config.ts` — image config

## Acceptance

- [x] الاختبار، وغياب المضيفين في إعدادات الإنتاج — evidence: `dev-image-hosts.test.ts`

## Notes

- Old name (Notion): T0b.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `ee0d90e`، اتعمل push). مُحسّن الصور في Next بيتابع إعادة التوجيه من غير ما يفحص الوجهة مقابل `remotePatterns`، فالمضيف `picsum.photos` لوحده يكفي والتاني احتياطي. عرض الصور ببيانات حقيقية هيتفحص مع الـ API المعزول.

## Bugs

None recorded.
