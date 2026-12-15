# T002 · قلب bundle-add-to-cart لـ live (F-A2)

Status: Done Depends on: —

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

## Implemented

Done 2026-12-15. Backend T030 (public `BundleDto.id`) is pushed; `pnpm api:sync` + `api:types` brought it in.

- `addBundle(bundleId, quantity)` in `src/modules/cart/api/cart-api.ts` calls `POST /cart/items` with `bundleId`.
- `AddToCartButton` takes `bundleId` (or `bookId`) and optional visible `children`; the offers bundle card and the
  «بتتباع مع بعض» box on the book page use it. Same login redirect, toast, cart refresh and API error text as books.
- `bundle-add-to-cart` is `live` in `features.ts`.

## Acceptance Criteria

- [x] The button adds the bundle; prices come from the API — evidence: `add-to-cart-button.test.tsx` (addBundle with
      the id), `offers-view.test.tsx`, `bought-together.test.tsx`, `features.test.ts`
- [ ] real-cart-checkout passes on Ziad's run — not run by the agent; the spec has no bundle step yet. The browser
      check of the cart showing the bundle line is Ziad's.

## Notes

- Gates: format, typecheck, lint, lint:css, api:check, 2406 unit tests, build. No screenshot: `/offers` is rendered on
  the server from the API, which the agent may not start; the markup is the old button, now enabled.
- Decided: reuse `AddToCartButton` instead of a second button, so the sign-in redirect and error handling stay in one
  place.

## Bugs

None recorded.
