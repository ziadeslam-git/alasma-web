# F3-59 · قايمة الداشبورد الكاملة (AdmMore)

Status: Done Depends on: F3-8 Track: ➕ متابعات بعد J

## Required

صفحة `/admin/menu` من الفريم، و«كل الأقسام» في قايمة الموبايل بقى رابط ليها. نفس بيانات وصلاحيات القايمة.

## Implemented

- `/admin/menu` (`ADMIN_MENU_ROUTE`): `AdminMenuPage` بنفس بيانات وصلاحيات القايمة، و«كل الأقسام» في قايمة الموبايل رابط ليها.

## Where

- `src/app/(admin)/admin/menu/`
- `src/modules/admin-shell/nav/menu-page.tsx` · `nav-config.ts`
- `src/modules/admin-shell/nav/menu-page.test.tsx` — الاختبارات
- `e2e/admin-sidebar.spec.ts` · `e2e/admin-nav-live.spec.ts` — e2e

## Acceptance

- [x] الصفحة من الفريم بنفس الصلاحيات — evidence: `menu-page.test.tsx`

## Notes

النتيجة (2026-12-07): typecheck وlint وlint:css وformat نجحوا، build نجح، وe2e (admin-sidebar وadmin-nav-live وadmin-shell وhome-dev) 39 نجح و12 متخطّي حسب المقاس، و`pnpm test` 2242 من 2243 والوحيد الفاشل اتصلّح ونجح لوحده. مقارنة 390 و1280 بالفريم مطابقة. الدخول للصفحة من الموبايل بس. اتعمل لها commit (main مساوي origin).

## Bugs

None recorded.
