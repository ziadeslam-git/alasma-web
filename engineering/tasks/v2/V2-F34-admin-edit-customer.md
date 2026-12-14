# V2-F34 · تعديل بيانات العميل من الداشبورد

Status: To Do Depends on: —

## What

The owner edits a customer account (name, phone, email) from `/admin/users`.

## Why

- Main spec (client document, إدارة حسابات العملاء من لوحة التحكم): «…الاطلاع على بياناته الأساسية وطلباته السابقة، مع
  إمكانية تعديل بيانات الحساب عند الحاجة.»

## How

Not planned yet.

From code (5008625): the admin users routes are list, details, role, status, message, permissions and export; nothing
edits the profile. Search, details and orders are built ([V2-F23](V2-F23-customer-message-and-export.md)).

### Screens and API

| Screen / route                   | Component(s)              | Endpoint (METHOD path)         | Fields shown (from the response)                                                                          | States                                    |
| -------------------------------- | ------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Customer drawer · `/admin/users` | `user-details-drawer.tsx` | `GET /api/v1/admin/users/{id}` | `UserDetailsDto`: `name`, `email`, `emailConfirmed`, `phone`, `isActive`, `role`, `lastLoginAt`, `orders` | saving; error; permission: `Users.Manage` |
|                                  |                           | edit profile: no route, Q2     | —                                                                                                         |                                           |

## Acceptance Criteria

- The owner edits the allowed fields and the change shows in the audit log.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Which fields may the owner change (email too, with a new confirmation)? -> Answer: unanswered (Ziad)
- Q2: The contract (route, body, audit entry). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
