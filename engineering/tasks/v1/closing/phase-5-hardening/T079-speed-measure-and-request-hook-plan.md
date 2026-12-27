# T079 · قياس السرعة وخطة الـhook الموحد للطلبات

Status: Planned (plan only, no code) Depends on: T072–T078

## Measured (2026-12-24, local `pnpm build`, raw bytes, not gzip)

- All `.next/static/chunks/*.js`: 2,862,164 bytes. Largest chunks: 234,511 / 223,329 / 200,839 / 159,592 / 152,907.
- Lighthouse: not run (needs the production server on 3105 and an install of the tool); gzip sizes: not measured.

## Plan: one request hook (not built)

Admin lists and several customer screens each fetch with their own effect, abort and state code (~77 files). A shared
`useApiQuery(key, fetcher)` with cancel-on-unmount, per-key cache and stale-while-revalidate would remove the copies and the
"request after unmount" cases. Decide after: (1) Ziad's go, (2) a per-module migration order (admin lists first), (3) whether
to adopt TanStack Query (new package, owner installs) or write a small in-house hook. Each module migrates in its own task.
