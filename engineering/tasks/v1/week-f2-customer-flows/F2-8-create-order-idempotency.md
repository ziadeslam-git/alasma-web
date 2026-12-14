# F2-8 · إنشاء الطلب بمفتاح تكرار (Idempotency-Key)

Status: Done Depends on: F2-7 Track: 🔴 D · Checkout وإنشاء الطلب

## Required

**المنفّذ والحجم (Notion):** Codex (B3) · كبيرة (أهم مهمة في الأسبوع)

**الاسم القديم:** F2.6

**الهدف:** ضغطتان متتاليتان أو ريفريش وسط الطلب ما ينتجوش طلباً مكرراً، ومن غير أي سعر مبعوت.

**بيعتمد على:** مهمة 7 · **بيأثر على:** سلة المشتريات وصفحة النجاح والـ MiniCart.

**بيكلم:** `POST /orders` بـ `Idempotency-Key`.

**المدخلات:** `{addressId, paymentMethod, couponCode?, notes?}` (ملاحظات حتى 1000 حرف). **المخرجات:** طلب واحد دايماً، ومسح المفتاح بعد النجاح.

**الأماكن والملفات:** `checkout/api/create-order.ts` · `checkout/provider/attempt-storage.ts` · `PlaceOrderButton`.

**اللي هيتنفذ:**

1. `create-order.ts` (`POST /orders`) وجسمه من حالة الـ provider بس `{addressId, paymentMethod, couponCode?, notes?}` (ما يتبنيش من أسعار معروضة أبداً). `notes` حتى 1000 حرف.
2. **قواعد المفتاح (Phase 0 في F2.5):** `crypto.randomUUID()` أول مرة المستخدم يأكّد، ويفضل نفسه طول ما الـ fingerprint ما اتغيّرش (إعادة بعد فشل شبكة أو 409 `idempotency_in_progress`)، ويتجدد لما الـ fingerprint يتغير أو بعد 422 `idempotency_key_mismatch`، ويتحفظ في `sessionStorage` وبيتمسح بعد النجاح. اختبارات لكل قاعدة (`randomUUID` وstorage وهميين).
3. `PlaceOrderButton`: معطّل لو الـ preview مش ok أو طريقة الدفع ناقصة أو طلب في الطريق، ونقرتان = طلب واحد (اختبار). 201 و200 نجاح، والـ replay (`Idempotency-Replayed: true`) نجاح. بعد النجاح: يتمسح المفتاح ويتحدّث الـ MiniCart ويتحوّل لصفحة النجاح.
4. الأخطاء: 409 `stock_insufficient` يعرض كل كتاب بـ `availableQuantity` ورابط للسلة، و`cart_has_unavailable_items` يعرض الأصناف ورابط للسلة، و`coupon_busy` إعادة محاولة، و409 `idempotency_in_progress` إعادة بنفس المفتاح بعد Retry-After (الباك إند بيستنى فعلياً فنادراً يظهر)، و422 `idempotency_key_mismatch` مفتاح جديد وطلب تأكيد تاني، وفشل الشبكة بيحافظ على نفس المفتاح مع إعادة المحاولة، وباقي الأكواد برسالتها.

**بوابة القبول:** نقرتان متتاليتان تنتجان طلباً واحداً (اختبار)، وكل فرع خطأ مغطّى، وaxe.

**خارج المهمة:** رفع الإيصال.

**المراجع:** Week 3 مهام 19 و20 و21 في الباك إند، وقرار 7.

**ملاحظات من الباك إند:** أي سعر أو إجمالي في الجسم بيتتجاهل. والطلب بيتنفذ في Transaction واحدة (المخزون والكوبون والسلة)، فأي فشل = rollback كامل، والمفتاح ما بيتستهلكش بفشل.

## Implemented

- `createOrder` (`POST /orders`) بجسم `{addressId, paymentMethod, couponCode?, notes?}` وهيدر `Idempotency-Key` (المكان الوحيد في الكود).
- المحاولة: `crypto.randomUUID()` مربوط بـ fingerprint (SHA-256) ومحفوظ في `sessionStorage` بـ TTL 30 دقيقة (`ATTEMPT_TTL_MS`)، بيتجدد مع تغيّر الـ fingerprint أو `idempotency_key_mismatch`، وبيتمسح بعد النجاح.
- `PlaceOrderButton` معطّل أثناء الطلب، و`AttemptSessionObserver` (مدخل `@/modules/checkout/observer`).

## Where

- `src/modules/checkout/api/create-order.ts` — `Idempotency-Key`
- `src/modules/checkout/provider/attempt-storage.ts` — `sessionStorage` (الاستثناء الوحيد)
- `src/modules/checkout/provider/checkout-provider.tsx` · `attempt-session-observer` · `src/modules/checkout/observer.ts`
- `src/modules/checkout/components/place-order.tsx`
- `src/modules/checkout/api/create-order.test.ts` · `provider/attempt-storage.test.ts` · `components/place-order.test.tsx` — الاختبارات

## Acceptance

- [x] نقرتان = طلب واحد — evidence: `place-order.test.tsx`
- [x] فروع الأخطاء (`stock_insufficient` و`cart_has_unavailable_items` و`coupon_busy` و`idempotency_*`) — evidence: `create-order.test.ts`, `place-order.test.tsx`
- [x] تحقق على API حقيقي — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين.

## Notes

اتقفلت 2026-12-14 بعد تجربة Ziad.

**النتيجة 🟡:** متنفذة وناقصها تحقق الـ API الحقيقي. استثناء متوافَق عليه: `sessionStorage` لسجل المحاولة في `attempt-storage.ts` فقط (TTL 30 دقيقة).

## Bugs

None recorded.
