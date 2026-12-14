# T008 · Show author social links on the store author page

Status: To Do
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item closing note

## What

The public author page shows the author's social links.

## Why

The admin form saves them, but the store page does not show them.

## How

1. Contract: `AuthorDetailsDto.socialLinks` exists in the backend `openapi.json`; run `pnpm api:sync`.
2. Module: `authors` author view, port the links from the `Author` frame.
3. Tests.

## Acceptance Criteria

- [ ] Links show when present; nothing shows when empty.

## Blockers

None.

## Open Questions

- Q1: `authors/components/author-view.test.tsx` already mentions `socialLinks`. Is it shown already? -> Answer: unanswered

## Reuse

`src/modules/authors`, `icon`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
