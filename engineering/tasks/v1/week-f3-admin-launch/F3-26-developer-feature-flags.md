# F3-26 · قسم المطور وفلاجات الميزات

Status: Done Depends on: F3-5 Track: 🟤 G · التحكم: صلاحيات وتنبيهات وفلاجات

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** المطور يفتح/يقفل ميزات الموقع (الـ 19 فلاج) بدون Deploy.

**العائد:** تسليم تدريجي وإطفاء سريع لأي ميزة بمشكلة.

**بتعتمد على:** 5 · **بتكلّم:** `GET /dev/feature-flags` · `PUT /dev/feature-flags/{key}` · **بتأثر على:** كل الموقع (العميل والأدمن، بعد الكاش).

**المدخلات:** `key` + `enabled`.

**المخرجات:** القايمة بحالتها.

**الصلاحية:** Developer فقط. SuperAdmin ← 403 (ADR-22) ← شاشة 403 لا تعرض أنها موجودة.

**أماكن الملفات:** `src/app/(admin)/admin/dev/page.tsx` · `src/modules/admin-dev/*`.

**المعالجة:**

1. تجميع الفلاجات حسب البادئة (Catalog, Marketing, Orders, Payments, Publishing, Reports, Cms).
2. التبديل بتأكيد، مع تحذير لو الفلاج مرتبط بصلاحيات.
3. بعد التبديل ← إعادة جلب `/feature-flags` للـ Sidebar.
4. ⚠️ TOTP لدخول القسم مؤجل V2 (قرار Ziad).

**الاختبارات:** MSW. اختبار 403 للمالك.

**خارج المهمة:** TOTP.

**سكرينات:** القايمة، تأكيد، 390.

## Implemented

- `/admin/dev` للـ Developer: فلاجات متجمعة بالـ module من `GET /dev/feature-flags`، بحث، فتح/طي، تبديل بتأكيد `PUT /dev/feature-flags/{key}`.

## Where

- `src/app/(admin)/admin/dev/page.tsx`
- `src/modules/admin-dev/api/dev-flags-api.ts` · `hooks/use-dev-flags.ts`
- `src/modules/admin-dev/components/dev-page.tsx` · `dev-sub-nav.tsx`
- `src/modules/admin-dev/components/admin-dev.test.tsx` — الاختبارات
- `e2e/admin-dev.spec.ts` — e2e

## Acceptance

- [x] MSW و403 للمالك — evidence: `admin-dev.test.tsx`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `PUT /dev/feature-flags/bulk` موجود في `dev-flags-api.ts` (في Notion الأزرار الجماعية كانت «قريباً»).

**النتيجة (2026-12-03):** ✅ تم، فاضل مراجعة الزوز. صفحة /admin/dev للـ Developer بس (SuperAdmin والـ 403 من الـ API ← شاشة 403 عادية، وزرار "لوحة المطوّر" في الـ sub-nav مخفي عن غيره). الفلاجات متجمعة بحسب module من الـ API، بحث، فتح/طيّ الكل، تبديل بتأكيد وبعده PUT وتحديث القايمة وقايمة المنيو. زرارات "تفعيل/تعطيل الكل" في كل مجموعة "قريباً" (مفيش bulk endpoint). كود الدخول OTP اتشال (TOTP = V2). اختبارات: 10 جداد، 1997 unit مرتين، e2e 749 نجح.

## Bugs

None recorded.
