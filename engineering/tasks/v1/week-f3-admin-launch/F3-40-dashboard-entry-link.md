# F3-40 · زرار الدخول للداشبورد (إضافة خارج الفريم)

Status: Done Depends on: F3-1 Track: ⚪ J · جاهزية الإطلاق

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** أيقونة «لوحة التحكم» في الهيدر العام وصف في قايمة الموبايل، بتودّي لـ `/admin` وتظهر للـ staff بس (أي دور غير Customer من `/me`)، من غير تخمين ولا storage.

## Implemented

- أيقونة «لوحة التحكم» في `AccountMenu` وصف `MenuDashboardLink` في قايمة الموبايل، بتظهر لما `hasStaffRole(useAuth().user.roles)` (أي دور غير Customer).

## Where

- `src/shared/config/admin-permissions.ts` — `hasStaffRole`
- `src/modules/account/components/account-menu.tsx` · `menu-dashboard-link.tsx`
- `src/modules/account/components/menu-dashboard-link.test.tsx` · `account-menu.test.tsx` — الاختبارات
- `e2e/site-dashboard-link.spec.ts` — e2e (3 أحجام)

## Acceptance

- [x] الأيقونة للـ staff بس من غير storage — evidence: `menu-dashboard-link.test.tsx`, `e2e/site-dashboard-link.spec.ts`

## Notes

رقم 37 كان محجوز لتنضيف بيانات الاختبار فاتسجلت دي كمهمة 40.

**النتيجة (2026-12-06):** اتنفذت. الدور من `useAuth().user.roles` عن طريق helper مشترك `hasStaffRole`. الأيقونة في `AccountMenu` والصف في `MenuDashboardLink` (menuAccount). اختبارات: 11 وحدة جديدة، و12 e2e (3 أحجام). الكل 2202 نجح. لقطات 390 و1280 اتشافت. ملحوظة: رقم 37 كان محجوز لتنضيف بيانات الاختبار فاتسجلت دي كمهمة 40.

## Bugs

None recorded.
