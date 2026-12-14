# F3-11 · الملاحظات الداخلية ورفع التنبيه من الطلب

Status: Done Depends on: F3-9 Track: 🟠 C · الطلبات والمدفوعات

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** الأدمن يكتب ملاحظة داخلية ويرفع تنبيه للمالك من صفحة الطلب.

**العائد:** تواصل داخلي بدون واتساب، والمالك يشوف المشاكل.

**بتعتمد على:** 9 · **بتكلّم:** `PATCH /admin/orders/{id}/notes` · `POST /admin/orders/{id}/alerts` · **بتأثر على:** `openAlertsCount`، إيميل المالك، صفحة التنبيهات (25).

**المدخلات:** `notes` (نص بيستبدل القديم). التنبيه: `type` (PaymentMismatch/SuspiciousOrder/CustomerIssue/Other) + `message` ≤ 1000.

**المخرجات:** الملاحظة المحفوظة، 201 للتنبيه.

**الصلاحيات:** `Orders.AddNote` و`Orders.RaiseAlert` (الأدمن والمالك). فلاج `Orders.Alerts`.

**أماكن الملفات:** `src/modules/admin-orders/components/{OrderNotes,RaiseAlertDialog}`.

**المعالجة:**

1. الملاحظات PATCH بتستبدل كل النص ← نحذّر "هيتبدل النص كله" ونعرض آخر نص قبل الحفظ.
2. التنبيه: نوع إجباري ورسالة، بعد النجاح toast وزيادة `openAlertsCount`.
3. الفلاج مقفول ← الزر مخفي/باهت للمالك.
4. النص يتعرض نص عادي (مش HTML).

**الاختبارات:** MSW. اختبار الاستبدال. اختبار الفلاج.

**خارج المهمة:** صندوق التنبيهات (25).

**سكرينات:** الملاحظات، حوار التنبيه.

## Implemented

- `OrderNotes`: `PATCH /admin/orders/{id}/notes` (الحقل `note`) بحد 1000 وتأكيد استبدال، ومقفول من غير `Orders.AddNote`.
- `RaiseAlertDialog`: `POST /admin/orders/{id}/alerts` بنوع إجباري (4) ورسالة ≤ 1000، وفلاج `Orders.Alerts`.

## Where

- `src/modules/admin-orders/components/order-notes.tsx` · `raise-alert-dialog.tsx`
- `src/modules/admin-orders/api/admin-order-details-api.ts`
- `e2e/admin-order-notes.spec.ts` — e2e

## Acceptance

- [x] MSW واختبار الاستبدال والفلاج — evidence: `e2e/admin-order-notes.spec.ts`, `admin-order-details-page.test.tsx`

## Notes

**النتيجة (2026-11-29):** ✅ تم وتمت المراجعة (على الفريم، بالصور جنب بعض). قسم الملاحظات في `/admin/orders/{id}` بيحفظ عن طريق `PATCH /admin/orders/{id}/notes` (الحقل في الجسم `note` مش `notes`)، وحد 1000 حرف، وبيطلب تأكيد لما فيه ملاحظة قديمة لأن الجديدة بتستبدلها، والزر مقفول من غير `Orders.AddNote`. حوار «رفع تنبيه» بنوع إجباري (4 أنواع) ورسالة إجبارية ≤ 1000 مع عداد، عبر `POST /admin/orders/{id}/alerts`، وبعد النجاح toast و`openAlertsCount` يزيد 1 محلياً (الـ API بيرجع التنبيه مش الطلب). فلاج `Orders.Alerts`: مخفي للأدمن لو مش موجود وباهت لو موجود ومقفول. أخطاء القواعد والتعارض بتظهر رسالة والباقي يسيب الحوار مفتوح. الأرقام: 1741 unit (3 تشغيلات كاملة خضرا) / 539 e2e passed (430 real-API متخطّاة) + spec جديد `admin-order-notes.spec.ts`. الصور في `/mnt/project-files/week3/task11/`.

**انحرافات (Deviations) ونقاط مفتوحة:** (1) سطر كاتب الملاحظة ووقتها فاضي لأن الـ API بيبعت النص بس. (2) زر «طباعة» وزر المالك «تأكيد الدفع» لسه بدون وظيفة (طباعة في المهمة 12). (3) مفيش فريم لحوار التنبيه فبيستخدم شكل الحوار المشترك. (4) زر رفع التنبيه ظاهر في رأس العرض فقط (زي فريم Limited): المالك مالوش مدخل لرفع تنبيه، والقرار متروك لـ Ziad لاحقاً (مش مخترَع). (5) إصلاح خارج المهمة: اختبار وحدة المدفوعات (مهمة 10) كان فيه race مع إعادة تحميل الطابور واتصلّح بانتظار قفل الحوار والقايمة.

## Bugs

None recorded.
