# F3-39 · تجهيز النشر

Status: Blocked Depends on: F3-36, F3-38

## What

تجهيز النشر: متغيرات البيئة والدومين وCORS والكوكي والمراقبة.

- قايمة: متغيرات البيئة، نفس الـ site للكوكي `alasma_rt` (SameSite/Secure)، CORS للدومين، headers Origin على refresh/logout، Search Console، Business Profile، GA4، اختبار Staging حقيقي مع الباك (IIS + SQL Server). الأسرار ما بتتحطش في الريبو.

## Why

من غير الإعداد ده الموقع ما ينفعش يتنشر بأمان (الكوكي والـ CORS والمراقبة).

## How

- **جزء الريبو (خلص، 2026-12-07):** `docs/deployment.md` فيه متغيرات `SITE_URL` و`API_ORIGIN` وقت البناء والتشغيل، وإعدادات الـ API، وأوامر الفحص، وقائمة Staging. الـ rewrites من `src/shared/config/api-rewrites.ts` (same-origin `/api/v1`).
- مفيش `NEXT_PUBLIC_API_URL` في الكود (تعارض مع نص الكارت).
- GA4 مش مبني.
- باقي الخطوات عند Ziad: الدومين والسيرفر والأسرار واختبار Staging.

## Acceptance Criteria

- [x] متغيرات البيئة موثّقة من غير أسرار — evidence: `docs/deployment.md`
- [ ] الدومين والسيرفر والأسرار متظبطين
- [ ] اختبار Staging حقيقي مع الباك، ومنه حد الطلبات لكل IP خلف Next
- [ ] Search Console وBusiness Profile
- [ ] GA4

## Blockers

- الدومين والسيرفر والأسرار عند Ziad.
- تشغيل Staging محتاج الباك منشور (IIS + SQL Server).

## Open Questions

- GA4: هيتبني ولا يتأجل؟ (مش مبني)
- نص الكارت بيذكر `NEXT_PUBLIC_API_URL` والكود بيستخدم `API_ORIGIN` و`SITE_URL`: الكارت يتصحح؟

## Bugs

None recorded.
