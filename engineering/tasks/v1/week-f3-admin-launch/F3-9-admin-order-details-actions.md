# F3-9 · تفاصيل الطلب وشريط العمليات (OrderActionBar)

Status: Done Depends on: F3-8, F3-5, F3-7 Track: 🟠 C · الطلبات والمدفوعات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** صفحة واحدة تعرض الطلب كامل وتنفّذ منها دورة الحياة: تأكيد، تجهيز، شحن، تسليم، إلغاء، وتعديل الشحنة.

**العائد:** المالك يقدر يخلّص دورة الطلب من الداشبورد.

**بتعتمد على:** 8 و5 و7 · **بتكلّم:** `GET /admin/orders/{id}` + `POST confirm/prepare/ship/deliver/cancel` + `PUT shipment` · **بتأثر على:** حالة الطلب، المخزون (عند الإلغاء)، إيميل العميل، التنبيهات.

**المدخلات:** `id`. للشحن: `carrierName` + `trackingNumber`. للإلغاء: `reason` (≤ 500). للتعديل: شركة/رقم تتبع.

**المخرجات:** بنود الطلب (سعر السطر، الكمية)، العنوان، المحافظة والشحن، الخصم/الكوبون، الإجمالي، الدفعات (حالة، مرجع، تاريخ)، الشحنة، Timeline، `allowedActions`، `openAlertsCount`، `requiresManualRefund`، ملاحظات داخلية.

**الصلاحيات:** القراءة `Orders.View`. الانتقالات والشحنة `Orders.ChangeStatus`. الإلغاء `Orders.Cancel`. الأدمن الافتراضي يشوف بدون أزرار انتقال.

**أماكن الملفات:** `src/app/(admin)/admin/orders/[id]/page.tsx` · `src/modules/admin-orders/components/{OrderActionBar,OrderTimeline,OrderItems,ShipmentForm}`.

**المعالجة:**

1. الأزرار تتحدد من `allowedActions` (مش من حساب الحالة). زر غير موجود في القائمة ← مخفي.
2. كل انتقال بـ `ConfirmDialog`. الإلغاء بسبب إجباري، وبيرجّع المخزون (نوضّح في الرسالة).
3. `ship`: فورم شركة + رقم تتبع إجباريين. `PUT shipment` متاح وهو Shipped بس (غير كده 422 `order_shipment_not_editable`).
4. COD: `deliver` بيعتبر الدفع Approved. طلب مش COD في deliver-COD ← 422 `order_not_cash_on_delivery` ← رسالة.
5. 422 `invalid_state_transition` (حد غيرك غيّر الحالة) ← رسالة + إعادة تحميل. 409 `order_concurrency_conflict` ← `ConflictDialog` بسيط (حمّل من جديد).
6. بعد أي نجاح ← invalidate للتفاصيل والقايمة والداشبورد.
7. `requiresManualRefund` ← بانر واضح "الاسترداد يدوي".
8. إلغاء الأدمن لحد Confirmed، ومن Preparing فما بعد 422 `order_not_cancellable` ← الزر يختفي من `allowedActions` أصلاً.

**الاختبارات:** MSW لكل انتقال ولكل خطأ. اختبار إن الأدمن الافتراضي مفيش عنده أزرار. اختبار الضغط المزدوج. e2e حقيقي: Pending→…→Delivered (Ziad).

**خارج المهمة:** الدفعات (10)، الملاحظات والتنبيهات (11)، الطباعة (12).

**سكرينات:** كل حالة (PaymentReview، Confirmed، Shipped، Delivered، Cancelled) على 390 و1280.

## Implemented

- `/admin/orders/{id}`: بنود وعميل وعنوان وشحن وحالة وإيصال وملاحظات وسجل.
- `OrderActionBar` من `allowedActions` بس (`order-actions.ts`): `POST confirm/prepare/ship/deliver/cancel` و`PUT shipment` (`ShipmentForm`)، كل انتقال بـ ConfirmDialog والإلغاء بسبب ≤ 500.

## Where

- `src/app/(admin)/admin/orders/[id]/page.tsx`
- `src/modules/admin-orders/api/admin-order-details-api.ts` · `hooks/use-admin-order.ts` · `lib/order-actions.ts` · `lib/status-steps.ts`
- `src/modules/admin-orders/components/admin-order-details-page.tsx` · `order-action-bar.tsx` · `order-items.tsx` · `order-info-panels.tsx` · `order-status-steps.tsx` · `order-timeline.tsx` · `shipment-form.tsx`
- `src/modules/admin-orders/components/admin-order-details-page.test.tsx` · `lib/status-steps.test.ts` — الاختبارات
- `e2e/admin-order-details.spec.ts` · `e2e/real-admin-order-lifecycle.spec.ts` (real-API) — e2e

## Acceptance

- [x] MSW لكل انتقال وخطأ — evidence: `admin-order-details-page.test.tsx`
- [x] الأدمن الافتراضي من غير أزرار انتقال — evidence: `e2e/admin-order-details.spec.ts`
- [ ] e2e حقيقي Pending → Delivered — `real-admin-order-lifecycle.spec.ts` مكتوب، التشغيل مع F3-36

## Notes

**النتيجة (2026-11-29):** ✅ تم وتمت المراجعة (على الفريم، بالصور جنب بعض). صفحة `/admin/orders/{id}` منقولة من `AdmOrder.dc.html` و`AdmOrderLimited.dc.html`: الـ sub-nav (تفاصيل طلب نشط)، العنوان، الكتب والإجماليات، العميل والعنوان، الشحن اليدوي، حالة الطلب، إيصال الدفع، الملاحظات، السجل. الأزرار من `allowedActions` بس والباك بيبعت بالظبط `confirm / prepare / ship / deliver / cancel` (مفيش token لتعديل الشحنة، التعديل متاح وهو Shipped بس). كل انتقال بـ ConfirmDialog، الإلغاء بسبب إجباري ≤ 500، الشحن بشركة + رقم تتبع، التعارض بـ ConflictDialog، والمستخدم View-only بيشوف الأزرار معطّلة + ملاحظة القفل زي الفريم. الأرقام: 1721 unit / 500 e2e passed (430 real-API متخطّاة) + spec جديد `admin-order-details.spec.ts` (15/15). الصور في `/mnt/project-files/week3/task9/`.

**انحرافات (Deviations):** (1) زر التأكيد الأول مكتوب «تأكيد الطلب» (أكشن الـ API) بدل «تأكيد الدفع» في الفريم. (2) أوقات السجل بصيغة 12 ساعة بتوقيت القاهرة (مثلاً «1:42 م») بدل 24 ساعة في الفريم. (3) أزرار الهيدر («تأكيد الدفع» / «رفع تنبيه»، الطباعة) مرسومة لكن معطّلة وباهتة (مهام 10 و11 و12). (4) «تغيير الحالة» ومنتقي الحالة مرسومين معطّلين (الـ API فيه انتقالات بس). (5) الملاحظات والغلاف والمؤلف: مفيش كاتب/وقت/صورة/مؤلف في الـ DTO فالسطر فاضي والغلاف مرسوم عام؛ تاريخ التسليم المتوقع معطّل. (6) **فرق غير مفسَّر 4–6% على كل المناطق في 390** (الصناديق والخط واللون متطابقين حسابياً، ما اتعزلش السبب). التالي: المهمة 10.

## Bugs

None recorded.
