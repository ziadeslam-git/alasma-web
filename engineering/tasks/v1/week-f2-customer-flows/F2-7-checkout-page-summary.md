# F2-7 · الـ Checkout: الصفحة والعنوان والملخص والكوبون والدفع

Status: In Progress Depends on: F2-3, F2-4 Track: 🔴 D · Checkout وإنشاء الطلب

## Required

**المنفّذ والحجم (Notion):** Codex (B3) · كبيرة

**الاسم القديم:** F2.5

**الهدف:** العميل يختار عنوانه ويشوف إجمالياً مطابقاً للـ API دائماً، ويطبّق كوبوناً، ويختار طريقة الدفع.

**بيعتمد على:** مهمتا 3 و4 · **بيأثر على:** إنشاء الطلب وصفحة النجاح.

**بيكلم:** `POST /checkout/preview` و`GET /payment-methods` و`/me/addresses`.

**المدخلات:** العنوان والكوبون وطريقة الدفع. **المخرجات:** `/checkout` بـ `CheckoutProvider` وOrderSummary وCouponBox وPaymentMethodPicker.

**اللي هيتنفذ:**

1. **Phase 0 (المنسّق):** `CheckoutProvider` و`useCheckout` (client) بحالة: `addressId` وكود الكوبون المُطبَّق وطريقة الدفع والملاحظات وحالة الـ preview (idle وloading وok وerror) ومحاولة الشراء `{fingerprint, key}` (قواعدها في F2.6). حراس الـ layout: RequireAuth، وإيميل مؤكد (وإلا البانر من غير نموذج)، وسلة فاضية تحوّل لـ `/cart`. رسائل أخطاء الـ checkout (`idempotency_*` و`cart_empty` و`order_line_price_invalid` و`shipping_zone_unavailable` و`payment_method_unavailable` و`coupon_busy` و`coupon_not_found` وكل `coupon_*`). مفتاح `checkout-flow` يبقى live و`pay-online-gateway` Soon، ورابط «إتمام الشراء» في السلة يبقى رابط عادي.
2. **الحزمة A · الصفحة وخطوة العنوان:** `/checkout` (layout من الـ board)، واختيار عنوان محفوظ (الافتراضي مسبق الاختيار) أو إضافة جديد بـ `AddressForm` أو تعديل، ومستخدم من غير عناوين يشوف نموذج الإضافة أولاً. اختيار العنوان بيحفظ في الـ provider ويطلق طلب preview. `/dev/checkout` بكل الحالات.
3. **الحزمة B · الملخص والكوبون والدفع:** `OrderSummary` (أسطر الـ preview وتحذيراتها والـ subtotal وcouponDiscount وshippingFee وملاحظة الشحن المجاني عند `freeShippingApplied` والإجمالي واسم المحافظة، كلها حقول API). `CouponBox` (تطبيق عبر الـ preview بـ `couponCode`، ورسالة `coupon_*`، وإزالة الكوبون). `PaymentMethodPicker` من `GET /payment-methods`: الدفع عند الاستلام (ملاحظة قصيرة)، والتحويل اليدوي (كل `transferNumbers` بتسمية القناة `VodafoneCash` و`InstaPay` والرقم `dir="ltr"`، وجملة `expiresInHours`، والتعليمات لو مش null، وملاحظة إن رفع الإيصال Soon). قائمة فاضية = منع الطلب برسالة.

**بوابة القبول:** الإجماليات تطابق الـ API دائماً (لا حساب محلي)، واختبار MSW لكل endpoint بنجاحه وأخطائه، واختبارات تفاعل للكوبون، وaxe، وe2e ديف على 360 و768 و1280.

**خارج المهمة:** إنشاء الطلب وصفحة النجاح (F2.6 وF2.7a).

**المراجع:** Week 3 مهام 15 و18 وS9، وقرارات 8 و10 و14.

**ملاحظات:** حراس الإيميل المؤكد لازم يعتمدوا على حالة محدّثة بعد `confirm-email` (متابعة F1: `useAuth().user.emailConfirmed` ممكن يفضل قديم لو الـ provider ما قراش `/me` تاني). تحذيرات المخزون (`out_of_stock` و`insufficient_stock`) ما بتمنعش المعاينة، والمنع الحقيقي في إنشاء الطلب.

## Implemented

- `CheckoutProvider` و`useCheckout`: العنوان والكوبون وطريقة الدفع والملاحظات وحالة الـ preview.
- `/checkout` (layout بـ `force-dynamic`): `AddressStep` و`OrderSummary` و`CouponBox` و`PaymentMethodPicker` و`NotesField` و`CheckoutSteps`.
- API: `POST /checkout/preview` (كل الأرقام منه) و`GET /payment-methods` (`transferNumbers` بـ `dir="ltr"` و`CopyButton`).
- مفتاح `checkout-flow` live و`pay-online-gateway` soon.

## Where

- `src/modules/checkout/provider/checkout-provider.tsx`
- `src/modules/checkout/api/preview.ts` · `payment-methods.ts`
- `src/modules/checkout/components/checkout-page.tsx` · `address-step.tsx` · `order-summary.tsx` · `coupon-box.tsx` · `payment-method-picker.tsx` · `notes-field.tsx` · `checkout-steps.tsx` · `copy-button.tsx`
- `src/app/(site)/checkout/layout.tsx` · `page.tsx`
- `src/modules/checkout/provider/checkout-provider.test.tsx` · `api/preview.test.ts` · `api/payment-methods.test.ts` · `components/checkout-page.test.tsx` · `address-step.test.tsx` · `coupon-box.test.tsx` · `order-summary.test.tsx` · `payment-method-picker.test.tsx` — الاختبارات
- `e2e/checkout-visual.spec.ts` · `e2e/real-cart-checkout.spec.ts` (real-API) — e2e

## Acceptance

- [x] الإجماليات من الـ API — evidence: `order-summary.test.tsx`
- [x] اختبار MSW لكل endpoint — evidence: `preview.test.ts`, `payment-methods.test.ts`
- [x] اختبارات تفاعل للكوبون — evidence: `coupon-box.test.tsx`
- [ ] تحقق على API حقيقي — `real-cart-checkout.spec.ts` مكتوب ومتخطّى من غير `E2E_REAL_API=1`؛ التشغيل مع F3-36 عند Ziad

## Notes

Status In Progress لأن Notion سجّلها 🟡: متنفذة وناقصها تحقق الـ API الحقيقي (اتنقل لـ F3-36).

**النتيجة 🟡:** متنفذة ومعمولها commit (`f437379` و`74ae7eb`)، ناقص تحقق الـ API الحقيقي (مهمة 11). حراس الإيميل المؤكد محتاجين حالة محدّثة بعد `confirm-email`.

## Bugs

None recorded.
