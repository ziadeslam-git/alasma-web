# T041 · لوجو الإيميل `public/brand/logo-alasma-email.png`

Status: In Progress Depends on: —

## What

From the plan "✅ FE-9 (2026-12-14)": لسه: لوجو الإيميل `public/brand/logo-alasma-email.png` مش موجود.
From the plan "📌 لسه مفتوح": ديزاين رسايل الإيميل: في الباك، والبرومبت جاهز ولسه ما اتنفذش.

Publish the email logo file at `/brand/logo-alasma-email.png` on the site.

## Why

The backend email layout (AlAsmaPro `src/AlAsmaPro.Application/Common/Email/Templates/EmailLayout.cs`,
`LogoPath = "/brand/logo-alasma-email.png"`, AlAsmaPro closing T004 order email design) loads the logo from the
site. At a693eae `public/brand/` holds only `feather.svg` and `logo-alasma-cream.svg`, so every email shows a broken
image until the PNG exists.

## How

1. Make the PNG from the existing cream SVG (the backend names a `.png`).
2. Add it as `public/brand/logo-alasma-email.png`; no code change.
3. Open the file at the deployed site and send one real email (AlAsmaPro T006 hosting checks).

## Implemented

2026-12-15: `public/brand/logo-alasma-email.png` (400 x 322, transparent, cream) made from the site logo
`public/brand/logo-alasma-cream.svg`, because email clients do not draw SVG and the email header is dark green
(`EmailTheme.Primary`). The logo is in the repo; no file from Ziad was needed.

## Acceptance Criteria

- [ ] `/brand/logo-alasma-email.png` returns the image on the deployed site.
- [ ] A real order email shows the logo.

## Blockers

None.

## Open Questions

- Q1: Which logo file? -> Answer: the cream site logo on a transparent background (the header is dark green).

## Bugs

None recorded.
