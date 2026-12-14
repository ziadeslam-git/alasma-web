# F2-9 · صفحة نجاح الطلب

Status: Done Depends on: F2-8 Track: 🔴 D · Checkout وإنشاء الطلب

## Required

**المنفّذ والحجم (Notion):** Codex (B3) · متوسطة

**الاسم القديم:** F2.7a

**الهدف:** العميل يعرف إن طلبه اتسجّل وإيه الخطوة الجاية.

**بيعتمد على:** مهمة 8 · **بيأثر على:** رفع الإيصال (89).

**بيكلم:** `GET /orders/{id}` و`GET /payment-methods`.

**المخرجات:** `/checkout/success/[orderId]` برقم الطلب والحالة والأصناف والتسعير وأرقام التحويل و`expiresAt` (noindex).

**اللي هيتنفذ:**

1. `/checkout/success/[orderId]` (الـ `orderId` يتفحص كـ GUID قبل أي نداء)، `noindex`، وبيحمّل `GET /orders/{id}`.
2. رقم الطلب وشارة الحالة والأصناف والتسعير (حقول API) وطريقة الدفع المختارة.
3. التحويل اليدوي: أرقام التحويل (من تفاصيل الطلب أو من `GET /payment-methods` أيهما الطلب بيوفّره، ويُذكر في التقرير) و`expiresAt` وملاحظة إن رفع الإيصال جاي (Soon). الدفع عند الاستلام: ملاحظة قصيرة.
4. روابط لتفاصيل الطلب وللمتجر.
5. `/dev/order-success` (تحويل يدوي ودفع عند الاستلام وباقة وتحميل وغير موجود).

**بوابة القبول:** الاختبارات وaxe وe2e ديف.

**خارج المهمة:** رفع الإيصال (F2.7b).

## Implemented

- `/checkout/success/[orderId]` (noindex): `OrderSuccess` بيقرا `GET /orders/{id}` و`GET /payment-methods` (أرقام التحويل من الإعداد الحالي)، ورقم الطلب والحالة والأصناف والتسعير و`expiresAt`.
- فورم رفع الإيصال (F2-89) جوه صفحة النجاح.

## Where

- `src/app/(site)/checkout/success/[orderId]/page.tsx`
- `src/modules/checkout/components/order-success.tsx`
- `src/modules/checkout/components/order-success.test.tsx` · `order-success-payment-proof.test.tsx` — الاختبارات
- `e2e/checkout-success.spec.ts` — e2e ديف

## Acceptance

- [x] الاختبارات وaxe وe2e ديف — evidence: `order-success.test.tsx`, `e2e/checkout-success.spec.ts`
- [x] تحقق على API حقيقي — تقرير Ziad (2026-12-14): جرّب الطلب والدفع على السيرفر الحقيقي وشغالين.

## Notes

اتقفلت 2026-12-14 بعد تجربة Ziad. طلب باك: لقطة أرقام التحويل داخل الطلب.

**النتيجة 🟡:** متنفذة وناقصها تحقق الـ API الحقيقي. أرقام التحويل بتتقرا من `/payment-methods` فبتعكس الإعداد الحالي (طلب باك إند: لقطة داخل الطلب).

## Bugs

None recorded.
