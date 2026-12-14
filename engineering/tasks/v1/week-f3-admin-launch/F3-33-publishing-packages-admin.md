# F3-33 · إدارة باقات النشر

Status: Done Depends on: F3-4, F3-7 Track: 🟡 I · المستخدمين والنشر والتدقيق (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** المالك يدير أقسام الباقات والباقات وبنودها وأنواع العمل.

**العائد:** تغيير الأسعار في دقايق من غير مطور.

**بتعتمد على:** 4 و7 · **بتكلّم:** `/admin/package-sections` · `/admin/packages` (+ `status`, `reorder {sectionId,packageIds}`, `duplicate`) · `/admin/packages/{id}/items` (+ `reorder {type,itemIds}`) · `/admin/manuscript-types` · **بتأثر على:** صفحة الباقات العامة (كاش ساعة) وSnapshot الطلبات.

**المدخلات:** القسم (الاسم، المدة بالشهور)، الباقة (العنوان، المقدمة، الشارة، السعر أو `priceNote`، النص الكامل، المميزات/الشروط/الخطوات)، نوع العمل.

**المخرجات:** تفاصيل الأدمن. `duplicate` ← 201 نسخة **مخفية** آخر القسم.

**الصلاحية:** `Packages.Manage` + فلاج `Publishing.Packages`. بدون rowVersion (آخر كتابة تكسب).

**المعالجة:** 409 `package_sections_has_packages` (قسم فيه باقات)، 409 `manuscript_types_in_use`. تغيير السعر/المدة متسجّل. البنود ثلاثة أنواع (Feature/Condition/Step). السعر فاضي ← `priceNote`.

**الاختبارات:** MSW. الترتيب. النسخ.

**خارج المهمة:** RowVersion للباقات (دين V2).

**سكرينات:** أقسام، باقة، بنود، 390.

## Implemented

- `/admin/packages`: أقسام (`/admin/package-sections`) وباقات (`/admin/packages` + `status` و`duplicate` و`reorder`) وبنود (`/items` + `reorder`) وأنواع المخطوطات (`/admin/manuscript-types` + `reorder`).

## Where

- `src/app/(admin)/admin/packages/`
- `src/modules/admin-packages/api/packages-api.ts` · `lib/package-form.ts` · `lib/reorder.ts`
- `src/modules/admin-packages/components/admin-packages-page.tsx` · `packages-view.tsx` · `package-editor.tsx` · `package-items.tsx` · `sections-view.tsx` · `types-view.tsx`
- `src/modules/admin-packages/components/admin-packages.test.tsx` · `lib/package-lib.test.ts` — الاختبارات
- `e2e/admin-packages.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-packages.test.tsx`, `package-lib.test.ts`

## Notes

**النتيجة (2026-12-05):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة /admin/packages (Packages.Manage) بـ 3 عروض في الـ URL: الباقات (كروت الفريم لكل قسم + فلتر قسم)، الأقسام، أنواع العمل. الباقة: إضافة/تعديل (السعر أو ملاحظة السعر، السعر الفاضي يتبعت null)، إخفاء/إظهار بتأكيد، نسخ (201 نسخة مخفية آخر القسم)، حذف، تقديم/تأخير. البنود: 3 أنواع، ترتيب كل نوع لوحده بسحب وبأزرار فوق/تحت. 409 بنصوص عربي خاصة. اختبارات: 18 وحدة + 21 e2e (3 مقاسات). ملاحظات: كارت الباقة بيعرض عدد البنود بدل «ما تشمله» (القايمة ما بترجعش النص)، «طلبات النشر» inert.

## Bugs

None recorded.
