# F2-6 · الطلبات: التعديل والإلغاء

Status: Done Depends on: F2-5 Track: 🟣 C · الطلبات والدفع والفاتورة

## Required

**المنفّذ والحجم (Notion):** Codex (B2) · متوسطة

**الاسم القديم:** F2.8b

**الهدف:** تعديل الطلب قبل التحضير وإلغاؤه بأمان، والأزرار من `canEdit` و`canCancel` بس.

**بيعتمد على:** مهمة 5 · **بيأثر على:** تفاصيل الطلب.

**بيكلم:** `PUT /orders/{id}` و`POST /orders/{id}/cancel`.

**المدخلات:** `rowVersion` والحقول المتغيرة. **المخرجات:** نافذتا تعديل وإلغاء بأخطاء مترجمة (409 يعيد التحميل).

**اللي هيتنفذ:**

1. نافذة التعديل: `PUT /orders/{id}` بـ `rowVersion` والحقول المتغيرة بس (الاسم والهاتف وحقول العنوان والملاحظات والمحافظة). المحافظة معطّلة بتوضيح إلا لو الحالة `PendingPayment`. serializer خاص بيحذف الحقول اللي ما اتغيّرتش، والفاضي `""` بيمسح الملاحظات أو العلامة المميزة (قرار 3).
2. أخطاء: 422 `order_zone_change_locked` و`order_not_editable` بالرسالة المترجمة، و409 `order_concurrency_conflict` بيعيد تحميل الطلب ويبلّغ المستخدم.
3. نافذة الإلغاء: تأكيد ثم `POST /orders/{id}/cancel`، و422 `order_not_cancellable` مترجم.

**بوابة القبول:** الأزرار من الـ API فقط، وتعديل من غير تغيير فعلي مش بيحرّك `rowVersion` (سلوك الباك إند).

**خارج المهمة:** اختبارات تفاعل النوافذ (F2.15).

**المراجع:** Week 3 مهمتا 23 و24 في الباك إند، وقرارات 3 و4 و5.

## Implemented

- `OrderEditDialog`: `PUT /orders/{id}` بـ `rowVersion` والحقول المتغيرة بس، والمحافظة مقفولة خارج `PendingPayment`.
- الإلغاء: `POST /orders/{id}/cancel` بتأكيد.
- `OrderActionsPanel` بيعرض الأزرار من `canEdit` و`canCancel`. 409 `order_concurrency_conflict` بيعيد تحميل الطلب.

## Where

- `src/modules/orders/api/orders-api.ts` — `PUT` والـ cancel
- `src/modules/orders/components/order-edit-dialog.tsx` · `order-actions-panel.tsx`
- `src/modules/orders/components/order-interactions.test.tsx` · `api/orders-api.test.ts` — الاختبارات
- `e2e/real-orders-edit.spec.ts` (real-API) — e2e

## Acceptance

- [x] الأزرار من الـ API فقط — evidence: `order-interactions.test.tsx`
- [x] الحقول المتغيرة و`rowVersion` بس — evidence: `order-interactions.test.tsx`

## Notes

اختبارات تفاعل النوافذ وفشل الشبكة اللي كانت ناقصة اتضافت في F2-10.

**النتيجة (2026-11-03):** اتنفذت. قواعد الباك إند: التعديل قبل Preparing، وتغيير المحافظة في `PendingPayment` بس، وإعادة حساب الشحن بالـ subtotal وخصم الكوبون المخزّنين، والإلغاء من `PendingPayment` أو `PaymentReview` أو `Confirmed` (العميل لحد `Order.LastCancelableStatus`) وبيرجّع المخزون والكوبون. **تعارض عقد مفتوح:** `UpdateRequest` المولَّد بيعلّم الحقول nullable كمطلوبة والباك إند بيقول المبعوت بس هو اللي بيتغيّر، فطُلب منهم تأكيد وتصحيح الـ OpenAPI. **ناقص (F2.15):** اختبارات تفاعل (تعديل وتعارض وإلغاء) واختبار فشل شبكة لكل نداء.

**النتيجة (2026-11-03) ✅:** تعارض عقد مفتوح (nullable في `UpdateRequest`) اتبعت للباك إند. ناقص (مهمة 10): اختبارات تفاعل النوافذ واختبار فشل شبكة لكل نداء.

## Bugs

None recorded.
