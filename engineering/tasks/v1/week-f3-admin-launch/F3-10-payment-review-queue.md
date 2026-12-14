# F3-10 · طابور مراجعة المدفوعات وإيصال التحويل

Status: Done Depends on: F3-6, F3-5 Track: 🟠 C · الطلبات والمدفوعات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** المالك يراجع تحويلات الدفع: يفتح صورة الإيصال، يقبل أو يرفض بسبب.

**العائد:** أسرع طريق من "العميل رفع إيصال" لـ "الطلب اتأكد".

**بتعتمد على:** 6 و5 · **بتكلّم:** `GET /admin/payments?status=Submitted` · `GET /{id}/proof` · `POST approve` · `POST reject {reason}` · **بتأثر على:** حالة الطلب (PaymentReview→Confirmed أو رجوع PendingPayment)، إيميل العميل.

**المدخلات:** فلتر الحالة (افتراضي Submitted، الأقدم أول). رفض: `reason` إجباري ≤ 500.

**المخرجات:** صفوف: رقم الطلب، المبلغ، المرجع، رقم المرسل، تاريخ الرفع. تفاصيل جانبية مع زر "عرض الإيصال" (Signed URL).

**الصلاحيات:** القراءة `Orders.View` (الأدمن يشوف). القبول/الرفض `Payments.Review` (المالك). الفلاج `Payments.ManualTransfer`.

**أماكن الملفات:** `src/app/(admin)/admin/payments/page.tsx` · `src/modules/admin-payments/*`.

**المعالجة:**

1. "عرض الإيصال" ← `openSignedUrl` (يطلب الرابط عند الضغط، تاب جديد، ما يتخزنش). رابط منتهي ← يطلب غيره.
2. القبول بتأكيد: "هيتأكد الطلب والدفعة معاً". القبول = Payment Approved + Order Confirmed في معاملة واحدة.
3. الرفض: سبب إجباري، والعميل بيستلم إيميل، والطلب يرجع PendingPayment (العميل يقدر يرفع إثبات جديد لحد `ExpiresAt`).
4. 422 `payment_not_submitted` (حد سبقك) ← رسالة + تحديث القايمة. 404 `payment_not_found`.
5. الأدمن الافتراضي يشوف القايمة والإيصال لكن **بدون** أزرار القبول/الرفض.
6. بعد النجاح: الصف يختفي من الطابور (invalidate)، وعدّاد الداشبورد يتحدث.
7. ⚠️ تعارض مسجّل: مهمة F2 رقم 89 قررت "ما فيش رفع جديد بعد Rejected" بينما الباك يسمح. المهمة دي بتعرض الرفض بسببه والعميل يشوف قراره في مهمة 99 من F2.

**الاختبارات:** MSW: قبول، رفض، 422، 404، رابط منتهي. اختبار الأدمن بدون أزرار. اختبار إن الرابط ما بيتسجلش.

**خارج المهمة:** تاريخ الدفعات المرفوضة بالتفصيل.

**سكرينات:** طابور، تفاصيل، حوار الرفض، 390.

## Implemented

- `/admin/payments` (`Orders.View`): 4 كروت (`payments-kpis.tsx`) وكروت تحويلات (`payment-card.tsx`) من `GET /admin/payments`.
- «الإيصال (خاص)»: `GET /admin/payments/{id}/proof` ← `openSignedUrl` (`receipt-preview.tsx`).
- قبول ورفض (`POST approve` و`POST reject {reason}`) لـ `Payments.Review` بس بحوار تأكيد.

## Where

- `src/app/(admin)/admin/payments/page.tsx`
- `src/modules/admin-payments/api/admin-payments-api.ts` · `hooks/use-payment-queue.ts` · `lib/payment-time.ts`
- `src/modules/admin-payments/components/admin-payments-page.tsx` · `payment-card.tsx` · `payments-kpis.tsx` · `receipt-preview.tsx`
- `src/modules/admin-payments/components/admin-payments-page.test.tsx` — الاختبارات
- `e2e/admin-payments.spec.ts` — e2e

## Acceptance

- [x] MSW: قبول ورفض و422 و404 ورابط منتهي — evidence: `admin-payments-page.test.tsx`
- [x] الأدمن من غير أزرار — evidence: `e2e/admin-payments.spec.ts`
- [x] الرابط ما بيتسجلش — evidence: `open-protected-document.ts` (`openSignedUrl`)

## Notes

**النتيجة (2026-11-29):** ✅ تم وتمت المراجعة (على الفريم، بالصور جنب بعض). صفحة `/admin/payments` منقولة من `AdmPayments.dc.html`: الـ sub-nav (مراجعة الدفع نشط ومربوط)، العنوان، 4 كروت أرقام، وكروت التحويلات. صندوق «الإيصال (خاص)» زرار بيطلب الرابط الموقّع عند الضغط ويفتحه في تاب جديد ومابيتخزنش ولا بيتسجّل. «تأكيد» بحوار («هيتأكد الطلب والدفعة معاً») و«رفض» بحوار وسبب إجباري ≤ 500. الأزرار لـ `Payments.Review` بس والصفحة لـ `Orders.View` (الأدمن الافتراضي بيشوف الكروت والإيصال بدون أزرار). 422 `payment_not_submitted` و404 و409 رسالة + إعادة تحميل، والصف بيختفي بعد النجاح. كل الـ computed styles مطابقة للفريم على 390 و1280. الأرقام: 1733 unit / 524 e2e passed (430 real-API متخطّاة) + spec جديد `admin-payments.spec.ts` (24/24). الصور في `/mnt/project-files/week3/task10/`.

**انحرافات (Deviations):** (1) كارت «مؤكدة اليوم» شرطة لأن `GET /admin/payments` مالوش فلتر تاريخ (فجوة باك: مطلوب فلتر تاريخ). (2) «تنتهي خلال 6 ساعات» محسوبة من الصفوف المحمّلة بس. (3) اسم الطريقة «تحويل يدوي» لأن العقد فيه ManualTransfer وCashOnDelivery بس (مش فودافون كاش/إنستاباي). (4) لو الطابور أكتر من 100 صف بتظهر ملاحظة بالباقي. (5) سطر المرجع والتليفون والتاريخ بيظهروا كـ hint لما الـ API يبعتهم (مش في الفريم). (6) إصلاح سطر واحد خارج المهمة: `'use client'` في `order-action-bar.tsx` (فحص lint).

## Bugs

- before 2026-12-14 · فتح أو تحميل إيصال التحويل بيجيب صورة شخص بدل الإيصال اللي العميل رفعه (`POST /orders/{id}/payment-proof`) → cause: unknown (مش معروف لسه فرونت ولا باك؛ محتاج إعادة إنتاج من المالك برقم الطلب والزر والرابط) → fix: none yet (المسار: `src/modules/admin-payments/components/receipt-preview.tsx`) · status: Open
