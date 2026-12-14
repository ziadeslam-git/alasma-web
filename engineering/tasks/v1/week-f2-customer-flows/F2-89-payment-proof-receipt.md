# F2-89 · رفع إيصال التحويل وإيصال الدفع المطبوع

Status: Done Depends on: F2-5, F2-9 Track: 🟣 C · الطلبات والدفع والفاتورة

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** العميل يرفع صورة إيصال التحويل من صفحة النجاح وتفاصيل الطلب، ويفتح ويطبع إيصال الدفع المعتمد.

**بيعتمد على:** مهمتا 5 و9 · **بيأثر على:** صفحة النجاح وتفاصيل الطلب وأعلام `payment-proof` و`payment-receipt`.

**بيكلم:** `POST /orders/{id}/payment-proof` و`GET /orders/{id}/payments/{paymentId}/receipt` (راجع عقد الـ API).

**المدخلات:** ملف الصورة، `transactionReference?`، `senderPhone?` (المبلغ ما بيتبعتش). **المخرجات:** الطلب بحالة PaymentReview، وتبويب جديد فيه HTML الإيصال.

**بوابة القبول:** الاختبارات (API وفورم وزر وأعلام وaxe) و`api:check`.

**خارج المهمة:** مشاهدة صورة الإثبات بعد الرفع (للأدمن بس).

**الـ API (من openapi.json، متطابق مع الباك إند):**
• `POST /api/v1/orders/{id}/payment-proof` (submitOrderPaymentProof) · Bearer · multipart/form-data: `screenshot` (JPEG أو PNG أو WebP، حد أقصى 5 MB) + `transactionReference` اختياري (حتى 100 حرف) + `senderPhone` اختياري (موبايل مصري). المبلغ لا يُرسل أبداً (= إجمالي الطلب). الرد 200 = OrderDetailsDto كامل والطلب ينتقل إلى PaymentReview. أخطاء: 400 `payment_proof_file_invalid` · 404 `order_not_found` · 409 `payment_reference_taken` · 413 · 422 `payment_proof_not_allowed` / `payment_proof_order_expired` / `payment_proof_already_submitted` · 429 مع Retry-After (حد الرفع).
• `GET /api/v1/orders/{id}/payments/{paymentId}/receipt` (getOrderPaymentReceipt) · Bearer · الرد 200 صفحة HTML كاملة (RTL مع QR) لدفعة Approved فقط، no-store. أخطاء: 422 `payment_receipt_not_available` · 404 `order_not_found` / `payment_not_found` · الفلاج المقفول `Orders.InvoicePrint` = 404.
• قراءة فقط (موجودة): `GET /orders/{id}` (payments[].id و status و rejectionReason) و`GET /payment-methods` (أرقام التحويل).

**الخطوات:**

1. طبقة الـ API في وحدة orders: `submitPaymentProof(orderId, {file, transactionReference, senderPhone})` بـ FormData (من غير Content-Type يدوي، والنوع المولّد للملف يحتاج cast موثّق) تُرجع Order، و`getPaymentReceiptHtml(orderId, paymentId)` تجيب النص مع الـ Bearer. ملفات جديدة: `api/payment-proof-api.ts` و`api/payment-receipt-api.ts`.
2. مكوّن `PaymentProofForm` (client) في وحدة orders ويُصدَّر من index.ts: اختيار ملف + مرجع التحويل + هاتف المرسل، فحص مسبق في المتصفح (النوع والحجم 5 MB) لتوفير الرحلة فقط والسيرفر هو الحكم، معاينة محلية للصورة بـ blob URL ويتم إلغاؤه (revoke)، زر مُعطّل أثناء الرفع، بعد النجاح `setOrder(result)` بدون إعادة جلب.
3. الشرط الذي يُظهر الفورم: `order.paymentMethod === 'ManualTransfer'` و`order.status === 'PendingPayment'` ودفعة `Pending` موجودة. غير كده: حالة Submitted/PaymentReview تظهر نص «تم استلام الإيصال، جاري المراجعة»، وRejected تظهر `rejectionReason` فقط (الرفع من جديد غير مثبت في العقد، سؤال 3).
4. ربطه في المكانين: `checkout/components/order-success.tsx` (مكان `FeatureGate payment-proof` وتحت أرقام التحويل) و`orders/components/order-details.tsx` (قسم المدفوعات). الـ checkout يستورد من `@/modules/orders` فقط.
5. رسائل الأخطاء بالعربي: إضافة الأكواد التالية إلى `apiErrors.codes` في ar.json (بأداة تعديل الملفات): `payment_proof_file_invalid` · `payment_proof_not_allowed` · `payment_proof_order_expired` · `payment_proof_already_submitted` · `payment_reference_taken` · `payment_receipt_not_available` · `payment_not_found`. (`order_not_found` و`request_too_large` موجودين.) 429 يعرض Retry-After.
6. إيصال الدفع المطبوع: زر «عرض وطباعة الإيصال» يظهر فقط لدفعة `status === 'Approved'` في تفاصيل الطلب. الطلب يحتاج Bearer فلا يصلح رابط عادي: نجيب الـ HTML بالـ client ثم نعرضه بـ Blob URL في تبويب جديد (noopener) أو iframe بـ sandbox، من غير `dangerouslySetInnerHTML` (مسموح فقط في cms-html.tsx و json-ld.tsx). نفتح التبويب بشكل متزامن مع الضغطة لتفادي حاجب النوافذ.
7. الفلاجز في `features.ts` (ملف مشترك): `payment-proof` من soon إلى live بعد نجاح الرفع end to end، وفلاج جديد `payment-receipt` (soon ثم live) لأن `order-invoice` تبع مهمة 90. تحديث تعليقات features.ts القديمة («endpoint is not delivered») و`features.test.ts` و`ar.test.ts` و`AGENTS.md` لو لزم. نصوص `checkout.proofSoon` و`orders.proof` تُستبدل بنصوص حقيقية.
8. اختبارات واجهة وMSW: handlers لـ payment-proof و receipt في `src/mocks/handlers.ts` (الـ endpoints متسلّمة فعلاً).

**الاختبارات المطلوبة:** (أ) orders-api: الرفع يبعث multipart بالحقول الصح ومن غير amount ويرجع Order، وكل كود خطأ (400/404/409/413/422/429) يتحول لـ ApiError صحيح · (ب) PaymentProofForm: رفض نوع غلط وحجم أكبر من 5 MB قبل الإرسال، تحقق هاتف مصري، زر معطل أثناء الرفع، نجاح يحدّث الحالة، رسالة عربية لكل كود، عدم ظهور الفورم لو COD أو الحالة غير PendingPayment، revoke للـ blob · (ج) زر الإيصال يظهر لـ Approved فقط، يعرض الـ HTML، ويتعامل مع 422 و404 · (د) FeatureGate: soon يعطّل ويكتب «قريباً»، live يعمل · (هـ) vitest-axe على الفورم وحالاته · (و) `pnpm api:check` يثبت أن العقد لم يتغير. اختياري لـ Ziad: spec حقيقي `real-payment-proof` على API معزول (Ziad فقط يشغّله).

**اللقطات (390 و1280، لازم أشوفها):** فورم الرفع في صفحة النجاح · نفس الفورم في تفاصيل الطلب · معاينة الصورة المختارة · رسالة ملف غير صالح · رسالة طلب منتهي/تم الرفع سابقاً · الحالة بعد الرفع (PaymentReview) · طلب فيه دفعة Approved وزر الإيصال · طلب COD من غير فورم · (لقطات من fixtures الاختبار أو dev، من غير تشغيل API حقيقي).

**الأعلام (Flags):** `payment-proof` (soon ثم live) · `payment-receipt` (جديد) · `order-invoice` يفضل soon (مهمة 90) · `email-change` لا علاقة.

**الملفات المشتركة (تعدّل مرة واحدة):** ar.json · ar.test.ts · features.ts · features.test.ts · src/mocks/handlers.ts · index.ts لوحدة orders · AGENTS.md (لو الوصف تغيّر).

**الـ Gates:** format:check · typecheck · lint · lint:css · test · api:check، وbuild/e2e لو المهمة طلبتهم.

**أسئلة مفتوحة (محتاجة قرار Ziad قبل التنفيذ):**

1. فلاج الباك إند `Orders.InvoicePrint`: لو مقفول، الإيصال يرد 404. هل هو مفتوح في قاعدة FrontendDev؟ واجهة الزر تتعامل مع 404 برسالة «غير متاح حالياً» (ولا تُحوَّل لـ order_not_found).
2. طريقة عرض الإيصال: تبويب جديد بـ Blob URL (المقترح، أبسط وطباعة المتصفح العادية) ولا iframe sandbox داخل الصفحة. الاتنين من غير dangerouslySetInnerHTML.
3. بعد رفض الدفعة (Rejected): العقد لا يقول إن كان العميل يقدر يرفع من جديد (payment_proof_not_allowed للطلبات غير PendingPayment). المقترح: لا نبني رفع ثاني ونعرض سبب الرفض فقط، ونسأل الباك إند.
4. مهلة الـ browser client الافتراضية 15 ثانية: رفع 5 MB على شبكة موبايل بطيئة ممكن يفشل. المقترح رفعها لهذا الاستدعاء فقط (timeoutMs أكبر) من غير تغيير سلوك باقي الـ API.
5. العميل لا يقدر يشوف صورة الإثبات بعد الرفع (الـ endpoint الوحيد للصورة `AdminPaymentProofDto` للأدمن)، فنكتفي بنص «تم الاستلام» وبمعاينة محلية قبل الإرسال فقط.

**تعارضات ملاحظة:** (1) تعليقات `features.ts` تقول إن endpoints الفاتورة والإثبات «غير متسلّمة» وهي موجودة في openapi.json · (2) كارت Notion يقول إن تفاصيل الإيصال غير مكتوبة وهي الآن محددة من العقد (الخطوة 6) · (3) `checkout.proofSoon` و`orders.proof` ما زالوا نصوص «قريباً».

**مكان التنفيذ:** صفحة النجاح وتفاصيل الطلب · وحدة `src/modules/orders` · endpoints: `/orders/{id}/payment-proof` و`/orders/{id}/payments/{paymentId}/receipt` · الاسم القديم: F2.7b (كان مهمة 15 في Wave 7).

**الحالة:** ✅ **النتيجة (2026-11-21):** اتنفذت واتعمل لها commit (31 ملف). رفع الإيصال في صفحة النجاح وتفاصيل الطلب، وزر «عرض وطباعة الإيصال» للدفعات Approved بس عبر Blob URL. الفلاجات: `payment-proof` live، `payment-receipt` جديد live، `order-invoice` soon (مهمة 90). الـ gates خضرا (163 ملف / 1226 اختبار) ولقطات 390 و1280 اتراجعت. تاب الإيصال فاضي في اللقطة لأنه fixture، يتأكد في e2e الحقيقي (Ziad).

## Implemented

- `submitPaymentProof` (`POST /orders/{id}/payment-proof`، FormData من غير Content-Type يدوي) و`getPaymentReceiptHtml` (`GET /orders/{id}/payments/{paymentId}/receipt`).
- `PaymentProofForm`: فحص نوع (JPEG/PNG/WebP) وحجم 5MB ومرجع ≤ 100 قبل الإرسال، معاينة blob بتتلغى، زر معطّل أثناء الرفع.
- `PaymentProofSection` بيظهر الفورم لـ ManualTransfer وPendingPayment وطلب مش منتهي، وبيعرض `rejectionReason` للمرفوض.
- `PaymentReceiptButton` لدفعة Approved يفتح HTML الإيصال بـ Blob URL في تبويب جديد.
- أعلام `payment-proof` و`payment-receipt` live.

## Where

- `src/modules/orders/api/payment-proof-api.ts` · `payment-receipt-api.ts`
- `src/modules/orders/components/payment-proof-form.tsx` · `payment-proof-section.tsx` · `payment-receipt-button.tsx`
- `src/modules/orders/schemas/payment-proof-validation.ts` — حدود الملف والمرجع
- `src/modules/orders/lib/open-payment-receipt.ts` · `open-printable-page.ts` · `printable-error-message.ts`
- `src/modules/checkout/components/order-success.tsx` — الفورم في صفحة النجاح
- `src/modules/orders/api/payment-proof-api.test.ts` · `payment-receipt-api.test.ts` · `components/payment-proof-form.test.tsx` · `payment-proof-section.test.tsx` · `payment-receipt-button.test.tsx` · `schemas/payment-proof-validation.test.ts` · `src/modules/checkout/components/order-success-payment-proof.test.tsx` — الاختبارات
- `e2e/real-payment-proof.spec.ts` (real-API) — e2e

## Acceptance

- [x] اختبارات الـ API والفورم والزر والأعلام — evidence: الملفات فوق
- [x] `api:check` — evidence: `src/shared/lib/api/openapi.json` متزامن (سكربت `api:check`)

## Notes

- قرار 20 (مفيش رفع تاني بعد الرفض) اتغيّر في F2-99.
- قرار 21 (مهلة 60 ثانية لنداء الرفع بس) جزء من الكارت.

**النتيجة (2026-11-21) ✅:** 31 مسار، تم الـ commit. متابعة: الباك إند بيسمح بإيصال جديد بعد الرفض ← مهمة 99.

## Bugs

None recorded.
