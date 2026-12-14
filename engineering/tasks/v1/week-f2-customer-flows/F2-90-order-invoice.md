# F2-90 · فاتورة الطلب

Status: Done Depends on: F2-5, F2-89 Track: 🟣 C · الطلبات والدفع والفاتورة

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الاسم القديم:** F2.8c

**الهدف:** العميل يفتح ويطبع فاتورة طلبه من تفاصيل الطلب.

**بيعتمد على:** مهمة 5 ومهمة 89 (نفس نمط التبويب) · **بيأثر على:** تفاصيل الطلب وفلاج `order-invoice`.

**الخطوات:**

1. تفعيل إجراء الفاتورة (كان «قريباً») في تفاصيل الطلب.
2. ربطه بالـ endpoint وفتح الفاتورة.

**بيكلم:** `GET /orders/{id}/invoice` (HTML A4 RTL مع QR، من Confirmed لحد Delivered).

**المخرجات:** زر «عرض وطباعة الفاتورة» يفتح تبويب جديد بـ Blob URL، وبيظهر لـ Confirmed لحد Delivered بس.

**الأماكن والملفات:** `order-invoice-api.ts` · `open-order-invoice.ts` · `open-printable-page.ts` · `printable-error-message.ts` · `order-invoice-button.tsx` · `order-details.tsx` · `handlers.ts` · `features.ts`.

## Implemented

- `OrderInvoiceButton` خلف `FeatureGate order-invoice` وبيظهر لـ `INVOICE_STATUSES` (Confirmed لحد Delivered).
- `getOrderInvoiceHtml` (`GET /orders/{id}/invoice`) و`openOrderInvoice` بيفتح التبويب متزامن مع الضغطة ثم Blob URL.
- 404 من غير `code` = فلاج مقفول ← «غير متاح الآن» (`printable-error-message.ts`).

## Where

- `src/modules/orders/api/order-invoice-api.ts`
- `src/modules/orders/lib/open-order-invoice.ts` · `open-printable-page.ts` · `printable-error-message.ts`
- `src/modules/orders/components/order-invoice-button.tsx` · `order-details.tsx`
- `src/modules/orders/api/order-invoice-api.test.ts` · `orders-documents-network.test.ts` · `lib/open-order-invoice.test.ts` · `components/order-invoice-button.test.tsx` · `order-details-invoice.test.tsx` — الاختبارات

## Acceptance

- [x] الزر لـ Confirmed لحد Delivered بس — evidence: `order-invoice-button.test.tsx`
- [x] فتح تبويب بـ Blob URL — evidence: `open-order-invoice.test.ts`

## Notes

**النتيجة (2026-11-21):** زرار «عرض وطباعة الفاتورة» يفتح الفاتورة في تاب جديد عبر Blob URL، ويظهر لحالات Confirmed لحد Delivered بس. `order-invoice` بقى live. 404 من غير كود = فلاج الباك إند `Orders.InvoicePrint` مقفول. 19 مسار، 1258 اختبار / 167 ملف. ⚠️ الشكل العام لصفحة تفاصيل الطلب لسه محتاج ريستايل (مهمة 97).

**النتيجة (2026-11-21) ✅:** `order-invoice` live، 19 مسار، 1258 اختبار / 167 ملف (baseline غير متحقق منه). 404 من غير code = فلاج مقفول. الثريد لقى شغلاً غير مكتوب منه في الشجرة، فاتراجع وكُمّل. ⚠️ الشكل العام لتفاصيل الطلب محتاج ريستايل ← مهمة 97.

## Bugs

None recorded.
