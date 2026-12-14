# T011 · Offers countdown

Status: Blocked
Depends on: none
Pair: AlAsmaPro T001
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item closing note

## What

The offers countdown shows the time left before a discount ends.

## Why

The design has it; the public API has no end date.

## How

1. After the pair: `pnpm api:sync`, wire, flip `offers-countdown`.

## Acceptance Criteria

- [ ] The countdown uses the API end date; nothing shows when null.

## Blockers

Waits for AlAsmaPro T001.

## Open Questions

None.

## Reuse

`offers` module.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
