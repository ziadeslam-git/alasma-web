# F3-32 · المستخدمين والموظفين

Status: Done Depends on: F3-4, F3-5 Track: 🟡 I · المستخدمين والنشر والتدقيق (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** بحث المستخدمين وتعطيلهم وإنشاء حسابات موظفين وتغيير الأدوار.

**العائد:** التحكم في الحسابات المشبوهة والموظفين بدون دخول الـ DB.

**بتعتمد على:** 4 و5 · **بتكلّم:** `GET /admin/users?q&role&isActive` · `GET /{id}` · `PATCH status` · `POST /admin/staff {name,email,phone?}` · `PUT role` · **بتأثر على:** تسجيل الدخول (الجلسات بتتلغى فوراً عند التعطيل).

**المدخلات:** بحث (اسم/إيميل/موبايل)، الدور، الحالة، `isActive`، `role`.

**المخرجات:** قايمة (الاسم، الإيميل، الموبايل، الدور، الحالة، تأكيد الإيميل، `createdAt` **ممكن null**). تفاصيل: عدد الطلبات، الإجمالي لغير الملغية، آخر 5 طلبات.

**الصلاحيات:** `Users.View` للعرض، `Users.Manage` للتعديل (المالك).

**المعالجة:**

1. التعطيل: ممنوع نفسك أو Developer، وSuperAdmin ما يعطّلش SuperAdmin ← 403 `users_cannot_disable`. الزر يتخفى لما مش مسموح ونعالج 403 برضه.
2. تغيير الدور: المالك يغيّر Customer وAdmin بس. 403 `users_role_change_forbidden`، 422 `users_role_unavailable`، 409 `users_concurrency_conflict`.
3. إنشاء موظف: 409 `users_email_taken`. بيستلم إيميل لتعيين كلمة المرور (نكتب ده في الواجهة).
4. التوكن القديم بيفضل شغال لحد 5 دقايق (ADR-6): نوضّحها في تأكيد التعطيل.
5. `createdAt` null ← نعرض "—".
6. الإيميل والموبايل بيانات شخصية: ما بتتسجلش.

**الاختبارات:** MSW لمصفوفة الأدوار. اختبار إخفاء الأزرار.

**خارج المهمة:** حذف حسابات، أدوار جديدة.

**سكرينات:** قايمة، تفاصيل، حوارات، 390.

## Implemented

- `/admin/users`: `GET /admin/users` و`GET /{id}` (`user-details-drawer.tsx`) و`PATCH status` (`status-toggle-dialog.tsx`) و`PUT role` (`role-change.tsx`).
- إضافة موظف `POST /admin/staff` (`staff-modal.tsx`)، و`/admin/team`.

## Where

- `src/app/(admin)/admin/users/` · `team/`
- `src/modules/admin-users/api/users-api.ts` · `lib/user-rules.ts`
- `src/modules/admin-users/components/admin-users-page.tsx` · `admin-team-page.tsx` · `users-columns.tsx` · `user-details-drawer.tsx` · `staff-modal.tsx` · `role-change.tsx` · `status-toggle-dialog.tsx`
- `src/modules/admin-users/components/admin-users.test.tsx` · `admin-team.test.tsx` · `lib/user-rules.test.ts` — الاختبارات
- `e2e/admin-users.spec.ts` · `e2e/admin-team.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-users.test.tsx`, `user-rules.test.ts`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): موظفو الناشرين (`/admin/team/publishers`، `publisher-staff-api.ts`) والتصدير والإحصائيات والرسائل (`GET /admin/users/export` و`/stats` و`POST /{id}/message`).

**النتيجة (2026-12-05):** ✅ صفحة /admin/users جاهزة: قايمة (بحث، دور، حالة، صفحة في الـ URL)، تفاصيل (عدد الطلبات، الإجمالي، آخر 5)، تعطيل/تفعيل بتأكيد بيوضّح مهلة التوكن 5 دقايق، تغيير الدور للمالك (Customer وAdmin)، إنشاء موظف مع تنبيه إيميل كلمة المرور، ومعالجة 403/409/422 بنصوص عربي. أعمدة الفريم (الطلبات والإنفاق والمحافظة) والـ KPI مش في الـ API فبقت inert/محذوفة. اختبارات: 30 وحدة جديدة + e2e 24 (8 × 3). unit الكامل 2125 ناجح. السكرينات في scratchpad/shots32.

## Bugs

None recorded.
