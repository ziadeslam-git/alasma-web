# F2-5 · الطلبات: القائمة والتفاصيل

Status: Done Depends on: F2-1, F2-2 Track: 🟣 C · الطلبات والدفع والفاتورة

## Required

**المنفّذ والحجم (Notion):** Codex (B2) · متوسطة

**الاسم القديم:** F2.8a

**الهدف:** العميل يشوف طلباته وتفاصيلها (طلباته هو بس).

**بيعتمد على:** مهمتا 1 و2 · **بيأثر على:** تعديل الطلب والإيصال والفاتورة وصفحة النجاح.

**بيكلم:** `GET /orders` و`GET /orders/{id}`.

**المدخلات:** `status` (7 قيم) وpage وpageSize. **المخرجات:** `/account/orders` و`/account/orders/[id]` (أسطر، باقات، عنوان، تسعير، دفعات، شحنة، timeline، `expiresAt`).

**الأماكن والملفات:** `src/modules/orders` · `/dev/orders` · `e2e/orders-dev.spec.ts`.

**اللي هيتنفذ:**

1. `src/modules/orders`: قائمة `/account/orders` (`GET /orders` بفلتر `status` من قيم `OrderStatus` السبع وpage وpageSize حتى 48)، كروت بـ `orderNumber` وشارة الحالة والإجمالي و`itemsCount` و`createdAt` بالمُنسّق و`canCancel`.
2. التفاصيل `/account/orders/[id]`: الأسطر ومكوّنات الباقة (الباقة = سطر أب + مكوّنات بسعر 0 تحته)، العنوان، التسعير (حقول API فقط)، الدفعات (شارة `PaymentStatus` من الخمس قيم)، الشحنة (null = لسه)، الـ timeline، و`expiresAt` (سطر «الطلب بيتلغي تلقائياً في ...» للتحويل اليدوي، ومخفي لو null)، والفاتورة ورفع الإيصال Soon.
3. فحص الـ `id` كـ GUID قبل أي نداء، و404 = حالة غير موجود، وجسم فاضي ما ينهارش.
4. تسميات عربية للحالات السبع (`PendingPayment` و`PaymentReview` و`Confirmed` و`Preparing` و`Shipped` و`Delivered` و`Cancelled`) والدفع (`Pending` و`Submitted` و`Approved` و`Rejected` و`Refunded`)، من غير اختراع حالة.
5. `/dev/orders` بكل الحالات وطلب باقة وطلب قرب ينتهي وقابل وغير قابل للتعديل، وe2e `orders-dev.spec.ts`.

**بوابة القبول:** الأزرار من الـ API فقط، وaxe، وlayout بدون overflow.

**خارج المهمة:** الفاتورة ورفع الإيصال (F2.7b وF2.8c).

**المراجع:** Week 3 مهمتا 17 و22 في الباك إند.

## Implemented

- `/account/orders` (`GET /orders` بفلتر `status` في الـ URL) و`/account/orders/[id]` (`GET /orders/{id}`)، و`isOrderId` بيفحص الـ GUID قبل النداء.
- `ORDER_STATUSES` السبع وتسميات عربية، وتفاصيل الطلب: أسطر وباقات وعنوان وتسعير ودفعات وشحنة وtimeline و`expiresAt`.
- `src/app/(site)/orders/[id]/page.tsx` بيحوّل روابط الإيميل لـ `/account/orders/{id}`.

## Where

- `src/modules/orders/api/orders-api.ts` — `GET /orders`، `GET /orders/{id}`، `isOrderId`، `ORDER_STATUSES`
- `src/modules/orders/components/orders-list.tsx` · `order-list-card.tsx` · `order-details.tsx` · `order-details-header.tsx` · `order-items-panel.tsx` · `order-payment-panel.tsx` · `order-status-panel.tsx`
- `src/app/(account)/account/orders/page.tsx` · `[id]/page.tsx` · `src/app/(site)/orders/[id]/page.tsx`
- `src/modules/orders/api/orders-api.test.ts` · `components/orders-list.test.tsx` · `order-details.test.tsx` — الاختبارات
- `e2e/orders-dev.spec.ts` · `e2e/real-order-details.spec.ts` (real-API) — e2e

## Acceptance

- [x] الأزرار من الـ API فقط — evidence: `order-actions-panel.tsx` (`canEdit` و`canCancel`)
- [x] axe وlayout من غير overflow — evidence: `e2e/orders-dev.spec.ts`

## Notes

**النتيجة (2026-11-03):** اتنفذت. كانت NOT STARTED وقت استئناف B2 واتبنت بالكامل بعده. الـ build: `ƒ /account/orders` و`ƒ /account/orders/[id]`. الاختبارات: `orders-api.test.ts` (33) و`orders-list.test.tsx` (1) و`order-details.test.tsx` (1). **حادثة:** فشل اختبارين في `orders-api.test.ts` (`expected 'default' to be 'no-store'`) واتشخّص غلط في الأول إن الكود ناقص `no-store`. الحقيقة (Antigravity شغّل الاختبار): الكود سليم، والـ assertion غلط لأن MSW بيعيد بناء الـ Request فـ `request.cache` جوه handler دايماً `'default'`. اتحقن `fetch` بيسجّل `METHOD path: cache` للنداءات الخمسة (قائمة ومناطق وتفاصيل وتعديل وإلغاء)، والنتيجة 33 من 33.

**النتيجة (2026-11-03) ✅:** `orders-api.test.ts` (33) و`orders-list` و`order-details`. حادثة: تشخيص غلط لفشل `no-store` (MSW بيعيد بناء الـ Request) واتصلح بحقن `fetch` بيسجّل الـ cache.

## Bugs

None recorded.
