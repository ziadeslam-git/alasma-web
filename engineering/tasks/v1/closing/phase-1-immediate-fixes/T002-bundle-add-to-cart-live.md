# T002 · قلب bundle-add-to-cart لـ live (F-A2)

Status: Blocked Depends on: —

## What

From the plan, المرحلة A, row F-A2:

- What: قلب `bundle-add-to-cart` لـ live لو الـ endpoint موجود.
- Why: الفلاج لسه soon رغم إن الباك سلّم.
- How: تأكيد العقد من schema ثم FeatureGate.
- Location: shared/config/features.ts + catalog.
- Validation: real-cart-checkout.

## Why

The offers page shows bundles but the add button stays "قريباً".

## How

Already in place at a693eae: `bundle-add-to-cart` is `soon` in `src/shared/config/features.ts` with the reason "the
public bundle has no id, so POST /cart/items cannot name it". The public `BundleDto` in the backend
`docs/openapi.json` (308b174) still has `slug` and no `id`, while `AddCartItemRequest` takes `bundleId`.

Once the contract names the bundle: `pnpm api:sync`, wire the button in `src/modules/offers`, flip the flag, unit
tests, and the real-cart-checkout e2e run by Ziad.

## Acceptance Criteria

- [ ] The button adds the bundle; the cart shows it with API prices.
- [ ] real-cart-checkout passes on Ziad's run.

## Blockers

- The public bundle has no id in the backend contract; no backend closing task covers it yet.

## Open Questions

- Q1: Should the backend expose the bundle id on the public `BundleDto`, or let `POST /cart/items` take a bundle
  slug? -> Answer: unanswered (Ziad / backend)

## Bugs

None recorded.
