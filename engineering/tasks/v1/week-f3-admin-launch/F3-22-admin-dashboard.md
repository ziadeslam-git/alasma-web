# F3-22 · الداشبورد الرئيسية

Status: Done Depends on: F3-4, F3-8 Track: 🩷 F · الداشبورد والتقارير

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** نظرة المالك الأولى على حال الدار: أرقام اليوم والشهر، المبيعات، الأكثر مبيعاً، توزيع الحالات، وما يحتاج تدخل.

**العائد:** قرارات سريعة وتنبيه لما فيه مشكلة.

**بتعتمد على:** 4 (للجداول) و8 · **بتكلّم:** `GET /admin/dashboard/summary` · `sales-chart?range` · `top-books?range&limit` · `orders-by-status?range` · **بتأثر على:** لا شيء.

**المدخلات:** `range` = 7d/30d/90d/12m (في URL)، `limit` ≤ 10.

**المخرجات:**

- summary: `{today:{orders,revenueRealized,revenueExpected}, month:{...}, pendingPaymentReviews, openAlerts, lowStockBooks, newPackageRequests, generatedAt}`.
- sales-chart: `[{bucket, orders, revenueRealized}]` بكل الفترات حتى الصفر.
- top-books: `[{bookId,title,quantity,revenue}]`.
- orders-by-status: `[{status,count}]` للسبع حالات.

**الصلاحية:** `Dashboard.View` + فلاج `Reports.Dashboard`. **الأدمن الافتراضي ما عندوش** ← صفحة مختلفة له (اختصارات الطلبات).

**أماكن الملفات:** `src/app/(admin)/admin/page.tsx` · `src/modules/admin-dashboard/*`.

**المعالجة:**

1. كروت أرقام: إيراد محقق (Delivered) وإيراد متوقع (Confirmed/Preparing/Shipped) **منفصلين بتعريف واضح** (tooltip).
2. كروت إجراءات: بانتظار مراجعة دفع ← `/admin/payments`، تنبيهات مفتوحة ← `/admin/alerts`، مخزون منخفض ← `/admin/books?lowStock`، طلبات نشر جديدة ← `/admin/manuscripts`. (كل كارت يختفي لو الصلاحية مش موجودة.)
3. الرسم: خط للمبيعات، أعمدة للحالات، جدول top-books. بدون مكتبة تقيلة (أو chart مشترك خفيف) وبدون ألوان حرفية (tokens).
4. زر تحديث يدوي + "آخر تحديث generatedAt". **مفيش polling** (قرار 20).
5. الفترات الفاضية = 0 (الباك بيملاها)، نعرضها كده.
6. الأرقام ما نحسبهاش، ما نجمعش buckets.
7. حالة الخطأ لكل كارت مستقلة (فشل الرسم ما يوقعش الصفحة).

**الاختبارات:** MSW بأرقام مكتوبة. اختبار الصلاحيات والكروت المخفية. axe على الرسوم (بدائل نصية/جدول).

**خارج المهمة:** لوحة المحتوى المنفصلة (FR-DSH-04)، GA4.

**سكرينات:** SuperAdmin كامل، فارغ (متجر جديد)، خطأ جزئي، 390.

## Implemented

- `/admin`: `DashboardView` (رصيد وكروت وإيرادات وأحدث الطلبات ومخزون منخفض وأكثر الكتب وحالات الطلبات) من `GET /admin/dashboard/summary` و`sales-chart` و`top-books` و`orders-by-status` و`GET /admin/orders` و`GET /admin/books`.
- زر تحديث يدوي من غير polling (`use-card.ts`)، والأجزاء من غير API معطّلة «قريباً».
- `ShortcutsPage` للموظف من غير صلاحية الداشبورد.

## Where

- `src/app/(admin)/admin/page.tsx`
- `src/modules/admin-dashboard/api/dashboard-api.ts` · `hooks/use-card.ts` · `lib/range.ts`
- `src/modules/admin-dashboard/components/dashboard-page.tsx` · `dashboard-view.tsx` · `kpi-grid.tsx` · `revenues-panel.tsx` · `recent-orders.tsx` · `low-stock.tsx` · `top-books.tsx` · `status-chart.tsx` · `shortcuts-page.tsx`
- `src/modules/admin-dashboard/components/admin-dashboard.test.tsx` — الاختبارات
- `e2e/admin-dashboard.spec.ts` — e2e

## Acceptance

- [x] MSW بأرقام مكتوبة والصلاحيات والكروت المخفية — evidence: `admin-dashboard.test.tsx`
- [x] axe على الرسوم — evidence: `e2e/admin-dashboard.spec.ts`

## Notes

**النتيجة (2026-12-01):** اتعاد البناء كـ frame port لـ Admin.dc.html (رصيد، 4 كروت، الإيرادات، أحدث الطلبات، مخزون منخفض). 1950 اختبار وحدة x2، e2e الكامل 716 ناجح. فاضل مراجعة الزوز.

**النتيجة (2026-12-03):** اتكمّل الـ frame port: الأجزاء اللي الـ API مش بيغطيها (نسبة التغيير، طرق الدفع، هدف الشهر، توريد، سطر المؤلف) اترسمت معطّلة بعلامة «قريباً» وبشرطة بدل أرقام. 241 ملف / 1977 اختبار x2، e2e الكامل 734 ناجح و0 فاشل. فاضل مراجعة الزوز.

## Bugs

None recorded.
