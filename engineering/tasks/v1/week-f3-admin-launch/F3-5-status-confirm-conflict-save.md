# F3-5 · StatusPill + ConfirmDialog + ConflictDialog + StickySaveBar

Status: Done Depends on: F3-3 Track: 🟢 B · مكونات مشتركة

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** مكونات التفاعل الحساس: عرض الحالة، التأكيد، حل تعارض rowVersion، وحفظ الفورمات الطويلة.

**العائد:** سلوك واحد في كل العمليات المدمّرة والتعارضات.

**بتعتمد على:** 3 · **بتأثر على:** الطلبات، الكتب، الإعدادات، الإلغاء، الحذف.

**المدخلات:** `status` + نوعه (order/payment/book/review/alert/request/coupon)، رسائل التأكيد، نسخة المستخدم ونسخة السيرفر.

**المخرجات:** `StatusPill` بخريطة واحدة (label عربي + tone)، `ConfirmDialog` (عنوان، وصف، خطر/عادي، حقل سبب اختياري/إجباري بحد حروف)، `ConflictDialog` (يعرض اختلاف الحقول، 3 أزرار: "حمّل النسخة الجديدة" / "احتفظ بتعديلي واحفظ فوقها" / "إلغاء")، `StickySaveBar` (يظهر عند وجود تغيير، حفظ/تراجع، حالة حفظ).

**أماكن الملفات:** `src/shared/ui/admin/{status-pill,confirm-dialog,conflict-dialog,sticky-save-bar}`.

**المعالجة:**

1. "احتفظ بتعديلي": بيعيد الحفظ بالـ rowVersion الجديد بعد جلب النسخة (مش تجاوز للتحقق).
2. `ConfirmDialog` يمنع الضغط المزدوج (زر معطّل أثناء الطلب) ويرجّع focus للزر الأصلي.
3. السبب الإجباري: عدّاد حروف وحد (500 للإلغاء/الرفض).
4. مغادرة صفحة بتعديلات غير محفوظة ← تأكيد.
5. خريطة الحالات: الطلب (PendingPayment, PaymentReview, Confirmed, Preparing, Shipped, Delivered, Cancelled)، الدفعة، الكتاب (Draft/Published/Hidden/OutOfPrint)، التقييم، التنبيه، طلب النشر، البانر (Active/Scheduled/Expired/Hidden).

**الاختبارات:** مكون وaxe وlist لكل حالة. اختبار إن focus trap شغال.

**خارج المهمة:** Undo.

**سكرينات:** كل المكونات 390 و1280.

## Implemented

- `StatusPill` بخريطة واحدة (`status-map.ts`) و`ConfirmDialog` (سبب إجباري بعدّاد) و`ConflictDialog` (`resolve-conflict.ts`) و`StickySaveBar`.
- حارس المغادرة: `UnsavedChangesGuard` و`useUnsavedChangesGuard`.
- عرض تجريبي `/dev/admin-dialogs`.

## Where

- `src/shared/ui/admin/status-pill/` · `confirm-dialog/` · `conflict-dialog/` · `sticky-save-bar/`
- `src/app/(dev)/dev/admin-dialogs/`
- `status-pill.test.tsx` · `confirm-dialog.test.tsx` · `conflict-dialog.test.tsx` · `sticky-save-bar.test.tsx` (جوه نفس الفولدرات) — الاختبارات

## Acceptance

- [x] مكون وaxe لكل حالة — evidence: `status-pill.test.tsx`, `confirm-dialog.test.tsx`
- [x] focus trap — evidence: `confirm-dialog.test.tsx`
- [ ] زر Back في المتصفح مغطّى بحارس التعديلات — مش مغطّى (Notion)

## Notes

**النتيجة (2026-11-27):** ✅ تم (الأرقام: 1639 unit / 471 e2e passed). العرض التجريبي على `/dev/admin-dialogs`. ملاحظة: زر Back في المتصفح مش مغطّى بحارس التغييرات غير المحفوظة.

## Bugs

None recorded.
