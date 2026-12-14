# F3-34 · طلبات المخطوطات

Status: Done Depends on: F3-4, F3-6 Track: 🟡 I · المستخدمين والنشر والتدقيق (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك يراجع طلبات النشر ويفتح المخطوطة ويغيّر الحالة ويكتب ملاحظات متابعة.

**العائد:** متابعة منظمة لكل مؤلف.

**بتعتمد على:** 4 و6 · **بتكلّم:** `GET /admin/package-requests?status&packageId&from&to&q` · `GET /{id}` · `PATCH status` · `PATCH notes` · `GET /{id}/file` → `{url, expiresAt}` · **بتأثر على:** "طلباتي" عند العميل، إيميل تغيير الحالة.

**المدخلات:** الحالة (New/Contacted/Accepted/Rejected/Completed) وملاحظات (≤ 1000).

**المخرجات:** القايمة والتفاصيل (كل الحقول + `hasFile`)، رابط ملف 5 دقايق.

**الصلاحية:** `PackageRequests.Manage` + فلاج `Publishing.ManuscriptRequests`.

**المعالجة:** الانتقالات المسموحة بس (الأزرار من الحالة الحالية): New→Contacted|Rejected، Contacted→Accepted|Rejected، Accepted→Completed. غيرها 422 `package_request_invalid_transition`. الملف عبر `openSignedUrl`، ما يتخزنش. الملاحظات داخلية ما بتظهرش للعميل. بيانات المؤلف حساسة (موبايل، إيميل) ← ما بتتسجلش.

**الاختبارات:** MSW. اختبار الانتقالات.

**خارج المهمة:** فحص فيروسات (V2).

**سكرينات:** قايمة، تفاصيل، 390.

## Implemented

- `/admin/publishing-requests`: `GET /admin/package-requests` و`GET /{id}` (`request-details-drawer.tsx`) و`PATCH status` بانتقالات `transitions.ts` و`PATCH notes`، وملف المخطوطة `GET /{id}/file` بـ `openSignedUrl`.

## Where

- `src/app/(admin)/admin/publishing-requests/`
- `src/modules/admin-package-requests/api/requests-api.ts` · `lib/transitions.ts`
- `src/modules/admin-package-requests/components/admin-package-requests-page.tsx` · `request-details-drawer.tsx` · `request-notes.tsx` · `requests-columns.tsx`
- `src/modules/admin-package-requests/components/admin-package-requests.test.tsx` · `lib/transitions.test.ts` — الاختبارات
- `e2e/admin-package-requests.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-package-requests.test.tsx`, `transitions.test.ts`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `GET /counts` و`POST /bulk-status` و`POST /{id}/reply` (`request-reply.tsx`).

**النتيجة (2026-12-05):** ✅ منفّذة ومقبولة. صفحة /admin/publishing-requests (PackageRequests.Manage): قايمة بفلاتر الحالة والباقة والتاريخ والبحث في الـ URL، تفاصيل كاملة في Drawer، تغيير حالة بالانتقالات المسموحة بس وبتأكيد، ملاحظات داخلية ≤ 1000، فتح المخطوطة عبر openSignedUrl بدون تخزين أو تسجيل. ناقص من الـ API فبقى inert: أرقام الـ KPI (—)، اختيار الصفوف، زر الرد. اختبارات: 25 وحدة + 21 e2e، والكل 2170 نجح. القياس على الفريم: مواضع الأقسام متطابقة عند 1280 و390.

## Bugs

None recorded.
