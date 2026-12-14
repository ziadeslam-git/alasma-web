# T002 · Turn bundle add-to-cart live

Status: Blocked
Depends on: none
Pair: backend (new task needed)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A2

## What

The "add bundle" button on the offers page adds the bundle to the cart.

## Why

The flag is still `soon` although the backend delivered bundles.

## How

1. Contract: confirm a public bundle id and the cart call that takes it.
2. Module: wire the button in `offers`, flip `bundle-add-to-cart` to `live`.
3. Tests: unit, plus the real-cart-checkout e2e run by the owner.

## Acceptance Criteria

- [ ] The button adds the bundle; the cart shows it with API prices.

## Blockers

`features.ts` says the public bundle has no id, so `POST /cart/items` cannot name it. Needs a backend change first.

## Open Questions

- Q1: Should the backend expose the bundle id publicly, or add a bundle cart endpoint? -> Answer: unanswered

## Reuse

`src/modules/offers`, the cart module.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
