# F3-20 · إعدادات المتجر وطرق الدفع

Status: Done Depends on: F3-5, F3-7 Track: 🔴 E · التسعير والشحن والإعدادات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** تعديل مفاتيح إعدادات المتجر المقسمة (شحن، طلبات، كوبونات، حجز، تحويلات، تواصل) وأرقام التحويل وتعليماته.

**العائد:** سلوك المتجر يتضبط من الداشبورد.

**بتعتمد على:** 5 و7 · **بتكلّم:** `GET /admin/settings` · `PUT /admin/settings {settings:[{key,value,rowVersion}]}` حد 8 · `GET /payment-methods` للمعاينة · **بتأثر على:** الطلبات (مدة الانتظار، نافذة الإلغاء، آخر حالة قابلة للإلغاء)، صفحة الدفع.

**المدخلات:** مفاتيح مثل `Order.PendingExpiryHours` و`Order.CustomerCancelWindowHours` (1–168) و`Order.LastCancelableStatus` (PendingPayment/PaymentReview/Confirmed بس) وأرقام فودافون كاش/إنستاباي.

**المخرجات:** قيم محفوظة بـ rowVersion جديد لكل مفتاح.

**الصلاحية:** `Settings.Manage`.

**أماكن الملفات:** `src/app/(admin)/admin/settings/page.tsx` · `src/modules/admin-settings/*`.

**المعالجة:**

1. تقسيم بتبويبات مجموعات. كل حقل بنوعه (رقم/اختيار/نص) من قواعد المفتاح.
2. الحفظ بدفعات ≤ 8 (لو التعديلات أكتر نقسّمها).
3. 409 على أي مفتاح ← `ConflictDialog` للمفتاح ده.
4. مفاتيح التواصل والتحويل تتعرض معاينة "كده العميل هيشوفها".
5. التحقق بحدود القيم قبل الإرسال (نفس قيود الباك).

**الاختبارات:** MSW: حفظ، 409، 400. اختبار تقسيم الدفعات.

**خارج المهمة:** إعدادات الفلاجات (26).

**سكرينات:** كل تبويب، StickySaveBar، 390.

## Implemented

- `/admin/settings`: تبويبات لكل مجموعة، حقل لكل مفتاح بنوعه (`setting-rules.ts`)، حفظ بـ `PUT /admin/settings` مقسّم بحد 8 مع rowVersion لكل مفتاح، و409 ← ConflictDialog.
- `CustomerPreview` من `GET /payment-methods`.

## Where

- `src/app/(admin)/admin/settings/page.tsx`
- `src/modules/admin-settings/api/settings-api.ts` · `hooks/use-settings-editor.ts` · `lib/setting-rules.ts` · `lib/describe-value.ts`
- `src/modules/admin-settings/components/settings-page.tsx` · `setting-field.tsx` · `customer-preview.tsx`
- `src/modules/admin-settings/components/admin-settings.test.tsx` — الاختبارات
- `e2e/admin-settings.spec.ts` — e2e

## Acceptance

- [x] MSW: حفظ و409 و400 — evidence: `admin-settings.test.tsx`
- [x] تقسيم الدفعات — evidence: `admin-settings.test.tsx`

## Notes

**النتيجة (2026-12-01):** اتنفذت. تبويبات لكل مجموعة من الـ API (شحن، طلبات، كوبونات، حجز، تحويلات، تواصل) بحقل لكل مفتاح بنوعه وبنفس حدود الباك قبل الإرسال، حفظ من كل التبويبات بنداء واحد بـ rowVersion لكل مفتاح، تقسيم الدفعات بحد 8 مع تقرير صادق للحفظ الجزئي، 409 بيفتح ConflictDialog (حمّل النسخة الجديدة / احتفظ بتعديلي بنسخة جديدة)، معاينة «كده العميل هيشوفها» لأرقام التحويل والتواصل مع المتاح دلوقتي من GET /payment-methods. 18 اختبار وحدة + 6 e2e جداد، 1915 unit (مرتين) و686 e2e passed (433 متخطّاة)، الصور week3/task20. فروق: الفريم فيه حقول ما لهاش مفتاح في الباك (نسبة خصم، إشعارات، تذكير السلة، نص الإلغاء) فلم تتبنّش، وزرّ «حفظ التغييرات» العلوي بقى StickySaveBar. ملاحظة: الـ API ما بيرجّعش قواعد المفاتيح فحدود كل مفتاح منقولة في الفرونت. تم إصلاح شريط الحفظ تحت المنيو السفلي في المكوّن المشترك.

## Bugs

None recorded.
