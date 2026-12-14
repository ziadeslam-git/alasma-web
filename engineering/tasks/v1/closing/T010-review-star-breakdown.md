# T010 · Reader reviews star breakdown

Status: To Do
Depends on: none
Pair: backend (delivered)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item closing note

## What

The bars under the average show the count per star.

## Why

The flag `review-distribution` is `soon` because the frontend contract has no count per star.

## How

1. `pnpm api:sync` then `pnpm api:types`: the backend `BookReviewsDto.ratingDistribution` is not in the frontend `openapi.json` yet (checked 2026-12-14).
2. Wire the bars from the `Product` frame.
3. Flip `review-distribution` to `live`.
4. Tests.

## Acceptance Criteria

- [ ] Bars match the API counts; screens at 390 and 1280.

## Blockers

None.

## Open Questions

None.

## Reuse

Reviews section in `catalog`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
