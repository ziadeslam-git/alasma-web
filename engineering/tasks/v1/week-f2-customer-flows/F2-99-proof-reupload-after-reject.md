# F2-99 · إعادة رفع الإيصال بعد الرفض

Status: Done Depends on: F2-89 Track: ⬜ G · متابعات ومهام جديدة

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** لو الدفعة اترفضت والطلب رجع PendingPayment، العميل يرفع إيصالاً جديداً لحد `ExpiresAt`.

**ليه:** قرار 2 في أسبوع 4 بالباك إند بيسمح بكده، ومهمة 89 اتبنت على افتراض إنه مش مثبت (قرار 20 هنا).

**بيعتمد على:** مهمة 89 · **بيأثر على:** شرط ظهور `PaymentProofForm` في تفاصيل الطلب وصفحة النجاح.

**اللي هيتنفذ:** (1) Step 0: من `openapi.json` ورد `GET /orders/{id}` نعرف هل بيتكوّن Payment جديد Pending بعد الرفض أو بيتقبل الرفع على الطلب مباشرة، وأي حالة بتسمح. لو العقد غير واضح ← سؤال للباك إند ومن غير تنفيذ. (2) لو واضح: الفورم يظهر بعد الرفض مع عرض سبب الرفض فوقه. (3) اختبارات الحالات (Rejected ثم رفع جديد، منتهي، تم الرفع).

**بوابة القبول:** لقطات للحالة، واختبارات، والـ gates.

**خارج المهمة:** أي تعديل في الباك إند.

## Implemented

- `PaymentProofSection`: الفورم بيظهر لما الطلب ManualTransfer وPendingPayment ومش منتهي (فيشمل بعد الرفض)، وبيعرض `rejectionReason` من الـ API فوقه، وبيتخبّى للمنتهي أو تحت المراجعة أو المتوافق عليه.

## Where

- `src/modules/orders/components/payment-proof-section.tsx` — الشرط (تعليق Task 99)
- `src/modules/orders/components/payment-proof-section.test.tsx` · `order-details-payment.test.tsx` — الاختبارات

## Acceptance

- [x] اختبارات الحالات (Rejected ثم رفع جديد، منتهي، تم الرفع) — evidence: `payment-proof-section.test.tsx`

## Notes

**النتيجة (2026-11-22):** اتقبلت واتعمل لها commit. بعد الرفض بيظهر سبب الرفض من الـ API، والنموذج بيتخبّى لما الطلب يبقى منتهي أو تحت المراجعة أو متوافَق عليه، وملاحظة الانتهاء بقت بصيغة الماضي. 1439 اختبار.

## Bugs

None recorded.
