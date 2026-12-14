# V2-F23 · رسالة للعميل وتصدير العملاء

Status: Done Depends on: —

## What

Write to one customer by email and export the customer list as CSV from `/admin/users`.

## Why

- V1 Closing Plan §5 (فرونت soon): «رسالة العميل، تصدير العملاء».
- Backend Task 4 (Done 2026-12-10): `GET /admin/users/export` and `POST /admin/users/{id}/message`.

## How

From code (c225f6b): `src/modules/admin-users/api/users-api.ts` calls both endpoints;
`src/modules/admin-users/components/message-dialog.tsx` and `admin-users-page.tsx` hold the UI.

## Acceptance Criteria

- [x] Export downloads the filtered list after a confirmation.
- [x] The message goes only to a customer with a confirmed email; API refusals show in the dialog.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.

## Notes

- Built in V1 although the plan lists it as V2 soon. Evidence in `admin-users.test.tsx`: "exports the filtered
  accounts after a confirmation and saves the file", "writes to a customer with a confirmed email and posts the subject
  and the text", "keeps the mail button off for staff accounts and unconfirmed emails", "shows the API refusal inside
  the dialog (422 users_cannot_message)".
- Real-API e2e not confirmed from the repo.
