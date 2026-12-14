# F3-2 · الـ Sidebar الذكي (من الصلاحيات والفلاجات)

Status: Done Depends on: F3-1 Track: 🔵 A · الأساس: الـ Shell والصلاحيات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** قايمة جانبية بتظهر لكل مستخدم الأقسام اللي يقدر يستخدمها بس، والمقفول من المطور يظهر باهت للمالك ومخفي للأدمن.

**العائد:** الأدمن ما يشوفش أزرار بتديله 403، والمالك يعرف إيه اللي لسه Soon.

**بتعتمد على:** 1 · **بتكلّم:** `GET /me` و`GET /feature-flags` · **بتأثر على:** التنقل في كل الأسبوع.

**المدخلات:** الصلاحيات + قايمة الفلاجات (للمالك فيها المقفول، لغيره المفعّل بس).

**المخرجات:** مجموعات: التشغيل (الداشبورد، الطلبات، المدفوعات، التنبيهات) · الكتالوج (كتب، مخزون، مؤلفين، أقسام، ناشرين، عروض) · التسعير (خصومات، كوبونات، شحن) · المحتوى (صفحات، بانرات، اقتباسات، فعاليات، تقييمات، حجوزات، نشرة) · النشر (باقات، طلبات النشر) · الإدارة (مستخدمين، صلاحيات، سجل، تقارير، إعدادات) · المطور (`/admin/dev` للـ Developer بس).

**أماكن الملفات:** `src/modules/admin-shell/nav/{nav-config.ts,top-nav.tsx,rail.tsx,menu-sheet.tsx} (اتغيّرت في مهمة 8b)` (config واحد: label, href, permission, flag?, group).

**المعالجة:**

1. كل عنصر: `{href, labelKey, permission, flag?}`. الظهور = عنده الصلاحية **و** (الفلاج مفعّل أو المستخدم مالك).
2. المالك + فلاج مقفول ← عنصر باهت + شارة "قريباً" وغير قابل للضغط (`FeatureLink`).
3. عنصر الصفحة الحالية `aria-current="page"`. [اتغيّرت في 8b: Pills علوية + Rail على 1280، وشيت "المزيد" على 390، بدل الـ Sidebar القابل للطي].
4. ⛔ عناصر مفيهاش API (سلات، فروع، بحث): ما بتظهرش أو بتظهر Soon حسب `features.ts`.
5. الأدمن الافتراضي يشوف: الداشبورد؟ (لا: `Dashboard.View` مش معاه افتراضياً) ← يشوف الطلبات والمدفوعات (قراءة) فقط. اتأكد باختبار.

**الاختبارات:** وحدة على دالة تصفية القايمة بمصفوفة (دور × صلاحيات × فلاجات). مكون: Admin افتراضي ← عنصرين بس. SuperAdmin ← الكل. Developer ← +`dev`.

**خارج المهمة:** بحث شامل (⛔).

**سكرينات:** SuperAdmin، Admin، عنصر باهت، drawer 390.

## Implemented

- `nav-config.ts`: مجموعات وعناصر `{href, labelKey, permission, flag?}` و`BUILT_ADMIN_ROUTES` (الصفحة المش مبنية = «قريباً»).
- `nav-filter.ts`: الظهور = صلاحية و(فلاج مفعّل أو مالك)، والمقفول للمالك باهت.
- الـ Sidebar القابل للطي اتشال في F3-8 (8b) وبقى Pills + Rail + شيت (`top-nav.tsx` و`rail.tsx` و`menu-sheet.tsx` و`appbar.tsx`).

## Where

- `src/modules/admin-shell/nav/nav-config.ts` · `nav-filter.ts` · `use-admin-nav.ts` · `sheet-groups.ts`
- `src/modules/admin-shell/nav/top-nav.tsx` · `rail.tsx` · `menu-sheet.tsx` · `appbar.tsx`
- `src/modules/admin-shell/nav/nav-filter.test.ts` · `built-routes.test.ts` · `sheet-groups.test.ts` — الاختبارات
- `e2e/admin-sidebar.spec.ts` · `e2e/admin-nav-live.spec.ts` — e2e

## Acceptance

- [x] دالة التصفية بمصفوفة دور × صلاحيات × فلاجات — evidence: `nav-filter.test.ts`
- [x] Admin افتراضي يشوف الطلبات والمدفوعات بس، SuperAdmin الكل، Developer + dev — evidence: `nav-filter.test.ts`, `e2e/admin-sidebar.spec.ts`

## Notes

**النتيجة (2026-11-27):** ✅ تم. الـ Sidebar اتبنى حسب مواصفة Notion (مجموعات قابلة للطي، المجموعة النشطة بس مفتوحة في الـ drawer) وليس حسب أيقونات الفريم. ⚠️ **اتلغى في مهمة 8b (2026-11-28):** الشل دلوقتي على الفريم (Pills + Rail + شيت)، والـ Sidebar اتشال.

## Bugs

None recorded.
