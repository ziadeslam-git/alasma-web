# T009 · Domain: Vercel domain, SITE_URL, CORS, sitemap and robots

Status: Blocked
Depends on: F3-39
Pair: AlAsmaPro T006
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item C-4

## What

The site runs on its own domain with refresh, sitemap and robots working.

## Why

It is the missing part of task 39 (same-origin cookie).

## How

1. Owner buys the domain.
2. Vercel domain, `SITE_URL`.
3. Backend CORS (pair).
4. sitemap / robots check.

## Acceptance Criteria

- [ ] Refresh works on the domain; SEO spec passes.

## Blockers

The domain is not bought yet (owner).

## Open Questions

None.

## Reuse

`docs/deployment.md`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
