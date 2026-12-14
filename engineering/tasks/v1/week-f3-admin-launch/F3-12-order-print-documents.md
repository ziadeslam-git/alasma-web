# F3-12 · طباعة الفاتورة وبوليصة الشحن وإيصال الدفع

Status: Done Depends on: F3-6, F3-9 Track: 🟠 C · الطلبات والمدفوعات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** أزرار طباعة من صفحة الطلب والدفعة تفتح مستند HTML جاهز (RTL + QR) في تاب جديد.

**العائد:** تجهيز الشحنات والحسابات من غير أدوات خارجية.

**بتعتمد على:** 6 و9 · **بتكلّم:** `GET /admin/orders/{id}/invoice` · `/shipping-label` · `GET /admin/payments/{id}/receipt` · **بتأثر على:** لا شيء.

**المدخلات:** `orderId` أو `paymentId`.

**المخرجات:** `text/html` يتفتح في تاب. المتاح من Confirmed لـ Delivered.

**الصلاحية:** `Orders.View` + فلاج `Orders.InvoicePrint`.

**أماكن الملفات:** `src/modules/admin-orders/components/PrintMenu` (مجموعة أزرار في `OrderActionBar`) · نفس `openProtectedDocument`.

**المعالجة:**

1. الزر يظهر فقط لو الحالة مناسبة (من Confirmed). غير كده مخفي (مش 422).
2. 422 `invoice_not_available`/`shipping_label_not_available`/`payment_receipt_not_available` ← رسالة.
3. الفلاج مقفول (404) ← الزر مخفي/Soon. الإيصال لدفعة Approved بس.
4. CSP بتاع المستند بدون script ← زر "طباعة" يكون من متصفح التاب (Ctrl+P) مش من داخل المستند. نشرح في tooltip.
5. فتح متزامن مع النقرة (قرار 8).

**الاختبارات:** MSW HTML. اختبار فتح التاب. اختبار الحالة غير المناسبة. e2e حقيقي: Ziad يطبع فاتورة فعلاً.

**خارج المهمة:** قوالب مخصصة.

**سكرينات:** قايمة الطباعة. (المستند نفسه من الباك، نتحقق إنه RTL ويفتح.)

## Implemented

- `getAdminOrderInvoiceHtml` وأخواتها: `GET /admin/orders/{id}/invoice` و`/shipping-label` و`GET /admin/payments/{id}/receipt` بـ `openProtectedDocument`.
- 12b: صفحة `/admin/orders/prints` (`AdminPrintsPage` و`print-sheets.tsx`) من `GET /admin/orders`، وزر «طباعة» في رأس الطلب رابط ليها.
- زر المالك «تأكيد الدفع» في الطلب بـ `POST /admin/payments/{id}/approve` (`order-proof.tsx`).

## Where

- `src/modules/admin-orders/api/admin-order-documents-api.ts` · `lib/print-actions.ts` · `lib/printable-documents.ts` · `hooks/use-printable-orders.ts`
- `src/modules/admin-orders/components/admin-prints-page.tsx` · `print-sheets.tsx` · `order-proof.tsx`
- `src/app/(admin)/admin/orders/prints/page.tsx`
- `src/modules/admin-orders/lib/print-actions.test.ts` · `components/admin-prints-page.test.tsx` — الاختبارات
- `e2e/admin-order-print.spec.ts` · `e2e/admin-order-confirm-payment.spec.ts` — e2e

## Acceptance

- [x] MSW HTML وفتح التاب والحالة غير المناسبة — evidence: `print-actions.test.ts`, `e2e/admin-order-print.spec.ts`
- [ ] Ziad يطبع فاتورة فعلاً على الباك الحقيقي — مع F3-36

## Notes

**النتيجة (2026-11-29):** ✅ تم وتمت المراجعة (على الفريم، بالصور جنب بعض). زر «طباعة» في رأس `/admin/orders/{id}` بيفتح قايمة: فاتورة الطلب، وإيصال لكل دفعة Approved، وبوليصة الشحن. كل اختيار بيفتح مستند الباك (`GET /admin/orders/{id}/invoice` و`/shipping-label` و`GET /admin/payments/{id}/receipt`) في تاب جديد بـ `openProtectedDocument`: التاب بيتفتح في النقرة نفسها بدون opener والتوكن في الهيدر بس. القايمة بتظهر من Confirmed لـ Delivered بس (غير كده الزر مخفي، مش 422)، وبفلاج `Orders.InvoicePrint`: مخفي لو مش موجود وباهت لو مقفول. 422 برسالة (أضفنا نص `shipping_label_not_available`) ويقفل التاب الفاضي، و404 بدون كود = الفلاج مقفول فـ«الطباعة غير متاحة دلوقتي»، والـ pop-up المحجوب له رسالة. القايمة بتقول يستخدم Ctrl+P من التاب. الأرقام: 1758 unit (مرتين) / 557 e2e passed (430 real-API متخطّاة) + spec جديد `admin-order-print.spec.ts` (18/18). الصور في `/mnt/project-files/week3/task12/`.

**انحرافات (Deviations):** (1) الفريم بيربط «طباعة» بصفحة `AdmPrints.dc.html` (3 نماذج مطبوعة)، والـ API مالوش قايمة طباعة، فالزر بيفتح قايمة بدل ما يروح للصفحة، وبند «التقارير المطبوعة» في الـ sub-nav لسه غير مفعّل لحد قرار Ziad. (2) القايمة ملهاش فريم فبتستخدم شكل مشترك. (3) فرق 11% في بكسلات زر الطباعة على 390 (الأبعاد مطابقة والتخطيط مطابق، على الأغلب sub-pixel) ما اتعزلش السبب؛ على 1280 صفر. (4) زر المالك «تأكيد الدفع» لسه غير مفعّل ومعتم.

**مفتوح لـ Ziad:** الـ real-API e2e والـ Lighthouse، وطباعة فاتورة حقيقية من الباك الحقيقي (المطلوب في الكارت)، ومدخل المالك لرفع تنبيه، وصفحة «التقارير المطبوعة»، وربط زر المالك «تأكيد الدفع» بـ `/admin/payments`.

**تصحيح 12b (2026-11-29):** ✅ انحرافات 1 و4 اتلغت بقرار Ziad. «التقارير المطبوعة» بقت صفحة حقيقية `/admin/orders/prints` منقولة من `AdmPrints.dc.html` (من غير endpoint جديد: القايمة من `GET /admin/orders` بأربع حالات، والمستندات من الطلب والدفعة)، ومربوطة من الـ sub-nav والمنيو وشيت الموبايل، وزر «طباعة» في رأس الطلب بقى رابط ليها بدل القايمة (قايمة الطباعة والـ print-menu اتشالت). زر المالك «تأكيد الدفع» شغّال بلون الفريم الداكن بـ `Payments.Review` وحوار تأكيد زي طابور المدفوعات و`POST /admin/payments/{id}/approve` ثم إعادة قراءة الطلب؛ من غير دفعة Submitted يفضل بلون الفريم معطّل وبسبب في الـ title. أزرار من غير API («تغيير الحالة» والتصدير) بقت بلون الفريم مع cursor not-allowed بدل الدمج. الأرقام: 1757 unit / 560 e2e passed (430 متخطّاة) + specs جديدة (`admin-order-print` مُعاد كتابته و`admin-order-confirm-payment`). الصور في `/mnt/project-files/week3/task12b/`. انحرافات: منتقي الطلب (آخر 10) وزر «طباعة» تحت كل نموذج إضافة منّي، و«تأكيد بواسطة» يظهر «المالك» لما يبعت الـ API `reviewedBy` بس.

## Bugs

None recorded.
