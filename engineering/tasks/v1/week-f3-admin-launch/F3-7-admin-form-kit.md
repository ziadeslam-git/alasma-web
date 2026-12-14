# F3-7 · أدوات الفورمات (Form kit)

Status: Done Depends on: F3-3, F3-5 Track: 🟢 B · مكونات مشتركة

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** حقول فورم موحّدة (نص، رقم، مبلغ، تاريخ، اختيار متعدد، تاريخ بدون وقت، HTML محرر) مربوطة بالتحقق من العقد.

**العائد:** تحقق متسق وأخطاء حقول من الباك تظهر تحت الحقل الصح.

**بتعتمد على:** 3 و5 · **بتأثر على:** كل شاشات الإدخال.

**المدخلات:** schema لكل فورم (zod) مبني على قيود العقد (أطوال، نطاقات).

**المخرجات:** `Field`, `MoneyInput` (قيمة رقمية، العرض بـ formatMoney)، `DateInput`، `MultiSelect` (مؤلفين/أقسام)، `useAdminForm` (يحوّل `errors.<field>` من الباك لأخطاء حقول)، `RichHtmlField` (محرر بسيط لصفحات السياسات والفعاليات).

**أماكن الملفات:** `src/shared/ui/admin/form/*`.

**المعالجة:**

1. أخطاء 400/422 بـ `errors.<field>` ← `setError` للحقل. بدون حقل ← banner أعلى الفورم.
2. المبلغ: ما نحسبش، نبعت القيمة زي ما اتكتبت بعد تحقق.
3. `endsAt` بتاريخ فقط للكوبونات: `DateInput` بوضع "تاريخ" ونكتب توضيح "نهاية اليوم بتوقيت القاهرة".
4. المحرر: HTML منقّى في الباك، والمعاينة بنفس `cms-html.tsx`. مفيش script.

**الاختبارات:** مكون لكل حقل. اختبار ربط أخطاء السيرفر.

**خارج المهمة:** محرر WYSIWYG متقدم.

## Implemented

- `useAdminForm` بيربط `errors.<field>` من الباك بالحقول و`FormBanner` للباقي، وقواعد تحقق في `validation.ts` (من غير zod).
- `MoneyInput` و`DateInput` و`MultiSelect` و`RichHtmlField` (معاينة بـ `renderPreview`).
- عرض تجريبي `/dev/admin-form`.

## Where

- `src/shared/ui/admin/form/` — `use-admin-form.ts` و`validation.ts` و`money-input.tsx` و`date-input.tsx` و`multi-select.tsx` و`rich-html-field.tsx` و`form-banner.tsx`
- `src/shared/ui/admin/form/form-kit.test.tsx` — الاختبارات

## Acceptance

- [x] مكون لكل حقل وربط أخطاء السيرفر — evidence: `form-kit.test.tsx`

## Notes

انحراف عن الكارت: مفيش zod ولا react-hook-form (مش في المشروع).

**النتيجة (2026-11-27):** ✅ تم (1679 unit / 471 e2e). في `src/shared/ui/admin/form`: `useAdminForm` وقواعد تحقق (بدون zod لأنه مش موجود في المشروع) و`MoneyInput` و`DateInput` و`MultiSelect` و`RichHtmlField` (المعاينة تتمرر كـ `renderPreview` بـ `CmsHtml`) و`FormBanner`. العرض التجريبي `/dev/admin-form`.

## Bugs

None recorded.
