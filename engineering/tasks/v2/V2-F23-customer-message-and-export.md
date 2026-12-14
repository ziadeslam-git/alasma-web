# V2-F23 · رسالة للعميل وتصدير العملاء

Status: Done Depends on: —

## What

Write to one customer by email and export the customer list as CSV from `/admin/users`.

## Why

- V1 Closing Plan §5 (فرونت soon): «رسالة العميل، تصدير العملاء».
- Backend Task 4 (Done 2026-12-10): `GET /admin/users/export` and `POST /admin/users/{id}/message`.
- Main spec (client document, إدارة حسابات العملاء من لوحة التحكم): «تُضاف لوحة/قسم لإدارة حسابات العملاء، يتيح للإدارة
  البحث عن العميل والاطلاع على بياناته الأساسية وطلباته السابقة».

## How

From code (c225f6b): `src/modules/admin-users/api/users-api.ts` calls both endpoints;
`src/modules/admin-users/components/message-dialog.tsx` and `admin-users-page.tsx` hold the UI.

### Screens and API

| Screen / route             | Component(s)                                                                                 | Endpoint (METHOD path)                                     | Fields shown (from the response)                                                                                 | States                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Customers · `/admin/users` | `admin-users-page.tsx`, `users-columns.tsx`, `user-details-drawer.tsx`, `message-dialog.tsx` | `GET /api/v1/admin/users` (`q`, `role`, `isActive`)        | `UserListItemDto`: `name`, `email`, `phone`, `governorate`, `ordersCount`, `totalSpent`, `isActive`, `createdAt` | loading; empty; error; sent toast; permission: `Users.View` (message and changes need `Users.Manage`) |
|                            |                                                                                              | `GET /api/v1/admin/users/{id}`                             | `UserDetailsDto`: `lastLoginAt`, `orders`                                                                        |                                                                                                       |
|                            |                                                                                              | `POST /api/v1/admin/users/{id}/message`                    | body `MessageUserRequest` `subject`, `message`                                                                   |                                                                                                       |
|                            |                                                                                              | `GET /api/v1/admin/users/export` (`q`, `role`, `isActive`) | CSV file                                                                                                         |                                                                                                       |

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
