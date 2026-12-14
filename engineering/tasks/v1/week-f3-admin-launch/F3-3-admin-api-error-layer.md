# F3-3 · طبقة API الإدارية ومعالج الأخطاء المركزي

Status: Done Depends on: F3-1 Track: 🔵 A · الأساس: الـ Shell والصلاحيات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** مكان واحد لكل استدعاءات `/admin/*` بأنواع مولّدة، ومترجم موحّد لأكواد الأخطاء لنصوص عربية.

**العائد:** كل شاشة تتعامل مع 400/403/404/409/422/429 بنفس الطريقة، بدون تكرار.

**بتعتمد على:** 1 · **بتكلّم:** `openapi.json` المولّد · **بتأثر على:** كل مهام الأسبوع.

**المدخلات:** `pnpm api:sync` ← الأنواع. ProblemDetails بـ `code` و`errors.<field>`.

**المخرجات:** `adminClient` (Bearer + `credentials:'include'` + `X-Correlation-Id`)، `mapApiError(error) → {kind, messageKey, fieldErrors, retryAfter?}`، ثوابت الأكواد (`order_concurrency_conflict` …)، helpers: `toRowVersion`, `buildQuery` (URL state ↔ query), `downloadBlob`, `asBlob` لملفات multipart.

**أماكن الملفات:** `src/shared/api/admin/*` · `src/shared/api/errors/admin-error-map.ts` · `ar.json` (مفاتيح الأخطاء).

**المعالجة:**

1. الأخطاء بالـ `code` مش بالـ `message`. كود غير معروف ← رسالة عامة + تسجيل dev.
2. 409: `order_concurrency_conflict` و`concurrency_conflict` و`*_concurrency_conflict` ← `kind:'conflict'`. `transient_conflict` ← `kind:'retry'` بعد `Retry-After`.
3. 400 `request_invalid` بـ `errors.<field>` ← ربط بحقول الفورم. 413 `request_too_large`. 429 ← `retryAfter` من الهيدر.
4. multipart: `FormData` builder يحوّل الكائنات المتداخلة لـ JSON نصي (المؤلفين والأقسام والبنود) بحسب العقد.
5. ملفات `null|string` في الأنواع المولّدة ← نعاملها `Blob` ونكتبها في ملف types مساعد (مش نعدّل المولّد).
6. ما نبنيش على نص `message`.

**الاختبارات:** وحدة لكل `kind` بـ ProblemDetails حقيقي (من `docs/samples/` لو موجود). اختبار `buildQuery` ذهاب وإياب.

**خارج المهمة:** UI.

## Implemented

- `createAdminClient` (Bearer و`credentials: 'include'` و`X-Correlation-Id` عن طريق `createCorrelationId`).
- `mapApiError` بيرجّع `kind` و`messageKey` و`fieldErrors` و`retryAfter`، و`ADMIN_ERROR_CODES` و`isConcurrencyCode`.
- helpers: `buildQuery` و`toRowVersion` و`downloadBlob` و`filenameFromContentDisposition` وبناء multipart.

## Where

- `src/shared/lib/api/admin/admin-client.ts` · `build-query.ts` · `row-version.ts` · `multipart.ts` · `download-blob.ts` · `index.ts`
- `src/shared/lib/api/admin/errors/admin-error-map.ts` · `admin-error-codes.ts`
- `src/shared/lib/api/admin/admin-client.test.ts` · `helpers.test.ts` · `download-blob.test.ts` · `errors/admin-error-map.test.ts` — الاختبارات

## Acceptance

- [x] وحدة لكل `kind` — evidence: `admin-error-map.test.ts`
- [x] `buildQuery` ذهاب وإياب — evidence: `helpers.test.ts`

## Notes

المسار الفعلي `src/shared/lib/api/admin` بدل `src/shared/api/admin` اللي في الكارت.

**النتيجة (2026-11-27):** ✅ تم. المسار `src/shared/lib/api/admin` (createAdminClient + mapApiError + multipart + download-blob).

## Bugs

None recorded.
