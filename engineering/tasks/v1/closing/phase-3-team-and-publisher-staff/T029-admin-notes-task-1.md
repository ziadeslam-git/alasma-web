# T029 · ملاحظات Ziad على الأدمن · تاسك 1

Status: Done Depends on: — Track: V1 closing · ملاحظات الأدمن (2026-12-13)

## Required

From the plan "ملاحظات Ziad على الأدمن (2026-12-13)": ✅ (بانتظار commit) تاسك 1: «إضافة مؤلف»، تابات الباقات
الأربعة في طلبات النشر، «فريق العمل» في تابات العملاء، لينك طرق الدفع، سطرا تفاصيل الطلب وعرض الأدمن.

## Implemented

Add-author route, the four package pills, the team tab and the payment methods link.

## Where

- `src/app/(admin)/admin/authors/new/` and `src/modules/admin-taxonomy/components/author-form-pages.tsx`.
- `src/modules/admin-package-requests/components/requests-sub-nav.tsx` — "the same four pills on both".
- `src/modules/admin-users/components/users-sub-nav.tsx` — team tab.
- `src/modules/admin-shell/nav/nav-config.ts` — payment methods → `/admin/settings?tab=Payment`, tested in
  `sheet-groups.test.ts`.

## Acceptance

- [x] Add author, package tabs, team tab, payment methods link — evidence: files above.
- [ ] Order details rows and admin display — not identified in code in this review.

## Notes

The "طرق الدفع" pill in the settings row (`settings-sub-nav.tsx` and the other settings sub-navs) still has no link
(`href: null`); only the menu entry links.

## Bugs

None recorded.
