# T024 · صفحة «فريق العمل» · تبويب الأدمن (FE-1)

Status: Done Depends on: — Track: V1 closing · FE-1 (2026-12-11)

## Required

From the plan "📋 خطة التنفيذ الكاملة (2026-12-11)": FE-1 صفحة «فريق العمل» · تبويب الأدمن (APIs موجودة): جدول
الأدمن (الاسم، الإيميل، الحالة، آخر دخول)، إضافة أدمن، إيقاف/تفعيل، سحب الأدمن (تحويل لعميل). تقدر تبدأ دلوقتي.
Existing backend (2026-12-11): POST /admin/staff، GET /admin/users?role=Admin، PUT /admin/users/{id}/role، PATCH
/admin/users/{id}/status، /admin/roles/Admin/permissions.

## Implemented

The team page lists staff by role with add, status, remove and a link to permissions.

## Where

- `src/app/(admin)/admin/team/page.tsx`, `src/modules/admin-users/components/admin-team-page.tsx`.
- `admin-team.test.tsx` — "asks for the Admin accounts first and shows them with their role and status", "sends the
  role, status, search and page of the URL", "hides the add, status and remove buttons and the permissions link
  without the permissions", "has no axe violations".

## Acceptance

- [x] Table, add, status and remove — evidence: `admin-team.test.tsx`.

## Notes

The "فريق العمل" tab in the customers row is in `users-sub-nav.tsx` (T029).

## Bugs

None recorded.
