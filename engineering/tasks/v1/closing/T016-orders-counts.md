# T016 · Orders cards from /admin/orders/counts

Status: To Do
Depends on: none
Pair: backend B-5
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-B5

## What

The order status cards read `/admin/orders/counts` instead of list calls.

## Why

The cards still come from list calls.

## How

1. Confirm the endpoint in `openapi.json`.
2. Wire the cards (no call found on 2026-12-14).
3. Tests.

## Acceptance Criteria

- [ ] One call fills the cards.

## Blockers

None if the endpoint is in the contract.

## Open Questions

- Q1: Is `/admin/orders/counts` in the backend contract? -> Answer: unanswered

## Reuse

Orders admin module.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
