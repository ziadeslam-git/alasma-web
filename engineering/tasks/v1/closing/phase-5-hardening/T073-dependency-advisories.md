# T073 · ترقية sanitize-html وإصلاح تحذيرات domutils

Status: In Progress Depends on: Ziad runs `pnpm install` (agents never install packages)

## Required

### What

Audit finding H1 (2026-12-23): `pnpm audit --prod` reported 9 findings (2 high, 7 moderate): `sanitize-html` below 2.18.2
(SMIL attribute bypass) and `domutils` up to 4.0.2 (denial of service) through `sanitize-html > htmlparser2`, plus
transitive `semver` ReDoS through `next`.

### How

- `package.json`: `sanitize-html` `^2.19.0` (it moves to `htmlparser2` 12 and `domutils` 4).
- `pnpm-workspace.yaml`: override `domutils` to `>=4.1.2`.
- Ziad runs `pnpm install`; then `pnpm audit --prod` must list no `sanitize-html` or `domutils` finding. The two `semver`
  findings come from `next` itself and wait for a Next release.

### Acceptance Criteria

- `pnpm audit --prod` shows no `sanitize-html` and no `domutils` advisory.
- The CMS sanitizer tests still pass (`src/modules/pages`), then the full suite.

## Bugs

None recorded.
