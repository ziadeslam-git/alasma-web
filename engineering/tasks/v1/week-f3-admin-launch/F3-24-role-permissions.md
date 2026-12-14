# F3-24 · شاشة الصلاحيات (Permissions)

Status: Done Depends on: F3-5 Track: 🟤 G · التحكم: صلاحيات وتنبيهات وفلاجات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** المالك يتحكم في صلاحيات دور Admin بمفاتيح تشغيل، فردية أو بمفتاح ميزة كامل.

**العائد:** تحكم فوري بدون كود: لو الأدمن اتثبتت ثقته نديه صلاحيات أكتر.

**بتعتمد على:** 5 · **بتكلّم:** `GET /admin/permissions/catalog` · `GET /admin/roles/{role}/permissions` · `PATCH .../{permission} {enabled}` · `PUT` (استبدال) · `POST reset` · `GET history` · `GET/PATCH /admin/roles/{role}/features` · **بتأثر على:** صلاحيات كل الأدمن (فوراً، الكاش بيتمسح).

**المدخلات:** `role` = Admin فقط. `{enabled:true|false}`.

**المخرجات:** كتالوج (key، اسم عربي، وصف، مجموعة، `isSensitive`)، الحالة الحالية، `blockedByFeature`، مفاتيح الميزات (Off/Partial/On + `blockedByDeveloperFlag`)، سجل التغييرات (id, changedAt, changedByName, permission, change).

**الصلاحية:** `Roles.Manage` (المالك). `Roles.Manage` نفسها مش بتتمنح.

**أماكن الملفات:** `src/app/(admin)/admin/permissions/page.tsx` · `src/modules/admin-permissions/*`.

**المعالجة:**

1. مفاتيح الميزات الأعلى، وتحتها مفاتيح الصلاحيات. الحساسة (`isSensitive`) بتأكيد قبل التفعيل.
2. الميزة المقفولة من المطور (`blockedByDeveloperFlag`/`blockedByFeature`) ← باهتة غير قابلة للتفعيل بتوضيح.
3. تبديل فردي (Idempotent) بتحديث متفائل مع rollback عند الفشل.
4. "رجوع للافتراضي" بتأكيد قوي. سجل التغييرات بترقيم وفلتر.
5. 403 `roles_role_not_manageable` / 404 `roles_role_unknown` ← رسالة.
6. مفيش override لكل أدمن (⛔ V2). نكتب ملاحظة "التغيير بيسري على كل الأدمن".

**الاختبارات:** MSW. اختبار الحالة Partial. اختبار rollback. اختبار إن الصلاحية الحساسة بتطلب تأكيد.

**خارج المهمة:** أدوار مخصصة.

**سكرينات:** الميزات، الصلاحيات، السجل، 390.

## Implemented

- `/admin/permissions` (`Roles.Manage`، دور Admin): `FeatureSwitches` (`GET/PATCH /admin/roles/{role}/features`) و`PermissionTable` (`GET /admin/roles/{role}/permissions` و`PATCH .../{permission}`) و`POST reset` و`HistoryPanel` (`GET history`).
- تبديل متفائل مع رجوع، وتأكيد للصلاحية الحساسة.

## Where

- `src/app/(admin)/admin/permissions/page.tsx`
- `src/modules/admin-permissions/api/permissions-api.ts` · `hooks/use-access.ts` · `use-history.ts` · `lib/access.ts`
- `src/modules/admin-permissions/components/permissions-page.tsx` · `feature-switches.tsx` · `permission-table.tsx` · `history-panel.tsx` · `toggle.tsx`
- `src/modules/admin-permissions/components/admin-permissions.test.tsx` — الاختبارات
- `e2e/admin-permissions.spec.ts` — e2e

## Acceptance

- [x] MSW وحالة Partial وrollback وتأكيد الحساسة — evidence: `admin-permissions.test.tsx`

## Notes

- `PUT` (استبدال) المذكور في الكارت مش مستخدم في `permissions-api.ts` (not found in code at 3e4c54d).
- اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): صلاحيات لكل أدمن لوحده: `GET /admin/users/{id}/permissions` و`user-permissions-page.tsx` و`e2e/admin-user-permissions.spec.ts` (كانت ⛔ في الأسبوع).

**النتيجة (2026-12-03):** ✅ تم (بانتظار مراجعة Ziad). صفحة `/admin/permissions` (Roles.Manage، دور Admin فقط): مفاتيح الميزات فوق (Off/Partial/On، والمقفولة من المطوّر باهتة وغير قابلة للتشغيل مع السبب)، ومفاتيح الصلاحيات تحت مجمّعة. التشغيل الفردي متفائل مع رجوع عند الفشل، وتشغيل صلاحية حساسة أو ميزة فيها حساسة بيطلب تأكيد، و«رجوع للوضع الافتراضي» بحوار تأكيد، والسجل بصفحات. أخطاء `roles_role_not_manageable` و`roles_role_unknown` بتظهر برسالة. ملاحظة «التغيير بيسري على كل الأدمن». الـ gates: prettier وtypecheck وlint وlint:css وapi:check نضاف، `pnpm test` مرتين 1976/1976، e2e الكامل 734 نجح و433 متخطى (real-API) و0 فشل. لقطات SuperAdmin عند 1280 و390 في `/mnt/project-files/week3/task24/`.

## Bugs

None recorded.
