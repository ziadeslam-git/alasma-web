# F3-23 · التقارير (عرض وتحميل CSV وطباعة)

Status: Done Depends on: F3-4, F3-6 Track: 🩷 F · الداشبورد والتقارير

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** خمس تقارير مع عرض JSON وتحميل CSV وفتح نسخة مطبوعة HTML.

**العائد:** أرقام للحسابات والضرايب بدقيقة.

**بتعتمد على:** 4 و6 · **بتكلّم:** `GET /admin/reports/{sales|inventory|orders|coupons|package-requests}?format=json|csv|html` · **بتأثر على:** سجل التدقيق (التصدير يتسجل).

**المدخلات:** `from/to` (≤ 366 يوم، مطلوبين لتقارير الفترة)، `groupBy` (المبيعات: day/month/book/category، الطلبات: status/zone/paymentMethod)، `format`.

**المخرجات:** صفوف وإجماليات (JSON)، ملف CSV (BOM)، أو HTML A4 RTL.

**الصلاحيات:** `Reports.View` + فلاج `Reports.Dashboard`. csv/html محتاجين كمان `Reports.Export` (مقفول افتراضياً): لو مقفول 403 `feature_disabled` ← الأزرار معطّلة بتلميح "اطلب من المطور تفعيل التصدير".

**أماكن الملفات:** `src/app/(admin)/admin/reports/page.tsx` · `src/modules/admin-reports/*`.

**المعالجة:**

1. اختيار تقرير ← فلاتره ← عرض JSON في جدول بإجماليات.
2. CSV بـ fetch+Blob (فيه Bearer) ويتنزّل باسم الملف من الهيدر. HTML بـ `openProtectedDocument`.
3. المبيعات = Delivered فقط بيوم التسليم (نكتب تعريف واضح فوق التقرير). كتاب جوه عرض يظهر بإيراد 0 (موثّق).
4. المخزون يشمل المخفي ويستبعد المحذوف، حركة آخر 30 يوم.
5. ⚠️ التقارير ناقصة في التصميم: نبنيها بنمط الجداول ونسجل الفرق.

**الاختبارات:** MSW لكل تقرير. اختبار مدى > 366. اختبار 403 `feature_disabled`. اختبار تسمية الملف.

**خارج المهمة:** Excel (V2).

**سكرينات:** كل تقرير، تصدير معطّل، 390.

## Implemented

- `/admin/reports`: 5 تقارير (`/admin/reports/sales` و`inventory` و`orders` و`coupons` و`package-requests`) بفلاتر في الـ URL وجدول بإجماليات الـ API.
- CSV بـ fetch + Blob واسم من `Content-Disposition`، وطباعة بـ `openProtectedDocument`، والتصدير معطّل بتلميح لحد فلاج `Reports.Export`.

## Where

- `src/app/(admin)/admin/reports/page.tsx`
- `src/modules/admin-reports/api/reports-api.ts` · `hooks/use-report.ts` · `lib/reports.ts` · `lib/columns.ts`
- `src/modules/admin-reports/components/reports-page.tsx` · `report-filters.tsx` · `report-table.tsx` · `export-bar.tsx`
- `src/modules/admin-reports/components/admin-reports.test.tsx` — الاختبارات
- `e2e/admin-reports.spec.ts` — e2e

## Acceptance

- [x] MSW لكل تقرير ومدى > 366 و403 `feature_disabled` وتسمية الملف — evidence: `admin-reports.test.tsx`

## Notes

**النتيجة (2026-12-02):** اتبنت صفحة `/admin/reports` بخمس تقارير (مبيعات، مخزون، طلبات، كوبونات، طلبات الباقات): فلاتر في الـ URL، جدول بإجماليات الـ API من غير حساب في الفرونت، CSV بـ fetch+Blob والاسم من هيدر Content-Disposition، وطباعة بـ `openProtectedDocument`. التصدير معطّل بتلميح «اطلب من المطور تفعيل التصدير» لحد فلاج `Reports.Export`، و403 `feature_disabled` بيظهر نفس التلميح. مدى أكتر من 366 يوم بيتمنع قبل الطلب. اتضاف `reports` لـ BUILT_ADMIN_ROUTES. الأرقام: 1963 unit (مرتين) / 728 e2e passed (433 متخطّاة) + spec جديد `admin-reports.spec.ts`. فاضل مراجعة الزوز.

## Bugs

None recorded.
