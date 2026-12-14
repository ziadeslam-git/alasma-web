# V2-F16 · حذف الحساب

Status: To Do Depends on: —

## What

The delete-account action in the profile danger zone (flag `account-delete`).

## Why

- V1 Closing Plan §5 (فرونت soon): «حذف الحساب».
- Main spec: no line asks for account deletion. The source is the V1 Closing Plan line above.

## How

Not planned yet.

From code (c225f6b): `src/modules/account/components/danger-zone.tsx` wraps it in
`FeatureGate feature="account-delete"`; `/me` has `get` and `put` only.

### Screens and API

| Screen / route                   | Component(s)      | Endpoint (METHOD path)                                    | Fields shown (from the response) | States                                                                  |
| -------------------------------- | ----------------- | --------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| Danger zone · `/account/profile` | `danger-zone.tsx` | delete account: no route (`/me` has GET and PUT only), Q3 | —                                | confirm dialog; error; signed out after success; soon: `account-delete` |

## Acceptance Criteria

- [ ] Deleting asks for confirmation, calls the API, signs the customer out and lands on the home page.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: What happens to orders and reviews of a deleted account? -> Answer: unanswered (Ziad)
- Q2: Does deleting need the password again? -> Answer: unanswered (Ziad)
- Q3: The contract (route, password check, what the reply returns). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
