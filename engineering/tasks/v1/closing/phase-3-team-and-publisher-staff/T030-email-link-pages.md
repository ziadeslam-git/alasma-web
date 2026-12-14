# T030 · لينكات الإيميل: الطلب وإلغاء الاشتراك · تاسك 2

Status: Done Depends on: — Track: V1 closing · ملاحظات الأدمن (2026-12-13)

## Required

From the plan "ملاحظات Ziad على الأدمن (2026-12-13)": ✅ (بانتظار commit) تاسك 2: لينكا الإيميل /orders/{id} وإلغاء
الاشتراك في النشرة.

## Implemented

`/orders/{id}` redirects to the account order page; the newsletter unsubscribe link has its page.

## Where

- `src/app/(site)/orders/[id]/page.tsx` — "The order e-mails of the API link to /orders/{id}".
- `src/app/(auth)/newsletter/unsubscribe/page.tsx`, `src/modules/newsletter/components/unsubscribe-view.tsx` and
  `unsubscribe-view.test.tsx`.

## Acceptance

- [x] Both e-mail links land on a page — evidence: files above.

## Notes

None.

## Bugs

None recorded.
