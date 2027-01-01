# T085 · رفع الفرونت على MonsterASP

Status: In Progress Depends on: —

## What

الفرونت لازم يشتغل على `alasmapro.com` من GitHub على MonsterASP (Git deploy، نوع Node.js SSR app) بدل Vercel.

## Why

قرار Ziad (2027-01-01). المصدر: `engineering/TRD.md` § Deployment on MonsterASP.

## How

1. `package-lock.json`: their server runs `npm install` and `npm run build`; the lock holds the runtime dependencies at the
   versions of `pnpm-lock.yaml` (without it npm resolved Next 16.5.3). pnpm stays the tool for development and CI.
2. Panel environment variables: `API_ORIGIN`, `SITE_URL` (names and public addresses only). `NODE_ENV` is not set.
3. No code change: `next start` reads `PORT`; nothing in `src` depends on Vercel.

## Acceptance Criteria

- [x] `package-lock.json` resolves the runtime dependencies to the same versions as pnpm.
- [x] "Build & publish" succeeds on MonsterASP (9220dc3).
- [ ] `/` and `/books` load over https, and `/api/v1/books` answers from the API (the build saw `API_ORIGIN`).
- [ ] `/sitemap.xml` and `/robots.txt` name `https://alasmapro.com` (the build saw `SITE_URL`).
- [ ] Sign in and refresh work after the backend allows the new origin.

## Blockers

None for the first deploy.

## Open Questions

- Q1: Do the panel variables reach the build? Not documented. → the first deploy answers it (checks above).
- Q2: Do the build limits fit this project? Not documented; measured locally: build peak 1856 MB, running site 141 MB.
  → the first deploy answers it. Fallback: `output: 'standalone'` and manual upload.

## Bugs

- 2027-01-01, first deploy: `/api/v1/books` answered 404 and `robots.txt` named `localhost:3000`, because the panel
  variables do not reach the build. Fixed by `deploy/monsterasp.env` + `scripts/load-deploy-env.mjs`. Checked locally with
  `npm run build` (rewrite and sitemap address present) and `pnpm build` (no file written).
- 2027-01-01, second deploy: `npm run build` failed with EPERM unlinking `.next/node_modules/postcss-…`, the link
  Turbopack made in the first build. Fixed: `transpilePackages: ['postcss']` (no link is made) and
  `NEXT_DIST_DIR=.next-server` in `deploy/monsterasp.env` (the old folder is never touched). Checked locally: two
  `npm run build` runs with a leftover link in `.next`, then `next start` served `/`, `/books`, `/api/v1/books`.
