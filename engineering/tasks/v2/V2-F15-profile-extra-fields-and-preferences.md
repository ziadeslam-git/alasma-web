# V2-F15 · تاريخ الميلاد واللغة وتفضيلات القراءة في الملف الشخصي

Status: To Do Depends on: —

## What

Birth date and preferred language on the profile (flag `profile-extra-fields`) and the reading-preference switches
(flag `reading-preferences`).

## Why

- `features.ts`: extra fields "GET/PUT /me has only fullName"; preferences "no preferences API".
- Main spec (client document): «دعم العربية والإنجليزية عند الإطلاق» (the language field, see
  [V2-25](V2-25-languages-and-branches.md)). No main-spec line asks for a birth date or reading preferences.

## How

Not planned yet.

From code (c225f6b):

- `src/modules/account/components/soon-profile-fields.tsx`: birth date and language, dimmed under
  `FeatureGate feature="profile-extra-fields"`. First and last name are live (backend B-06, 2026-12-10).
- `src/modules/account/components/reading-preferences.tsx`: `FeatureGate feature="reading-preferences"`.
- Contract: `UpdateMeCommand` already has `preferredLanguage`; no birth date and no preferences fields.

### Screens and API

| Screen / route               | Component(s)                                                             | Endpoint (METHOD path) | Fields shown (from the response)                                                                                 | States                                                                    |
| ---------------------------- | ------------------------------------------------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Profile · `/account/profile` | `profile-form.tsx`, `soon-profile-fields.tsx`, `reading-preferences.tsx` | `GET /api/v1/me`       | `MeResponse`: `firstName`, `lastName`, `fullName`, `email`, `phone`, `preferredLanguage`                         | saving; saved; error; soon: `profile-extra-fields`, `reading-preferences` |
|                              |                                                                          | `PUT /api/v1/me`       | body `UpdateMeCommand`: `firstName`, `lastName`, `phone`, `preferredLanguage`; no birth date or preferences (Q3) |                                                                           |

## Acceptance Criteria

- [ ] Each field saves through `PUT /me` and reads back from `GET /me`.

## Blockers

- Birth date and preferences: no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: The language half is unblocked in the contract; wire it now, or only with English (V2-25)? -> Answer:
  unanswered (Ziad)
- Q2: Is a birth date needed at all, and what is it used for? -> Answer: unanswered (Ziad)
- Q3: The contract for birth date and reading preferences on `MeResponse` and `UpdateMeCommand`. No AlAsmaPro V2 task
  covers it. -> Answer: unanswered (Ziad)

## Bugs

None recorded.

## Notes

- The `features.ts` comment and the component comment ("only fullName", "neither field") are out of date.
