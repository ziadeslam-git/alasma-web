# T041 · لوجو الإيميل `public/brand/logo-alasma-email.png`

Status: To Do Depends on: —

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

1. Get the PNG from Ziad; the backend names a `.png`, so the existing SVGs do not match the path.
2. Add it as `public/brand/logo-alasma-email.png`; no code change.
3. Open the file at the deployed site and send one real email (AlAsmaPro T006 hosting checks).

## Acceptance Criteria

- [ ] `/brand/logo-alasma-email.png` returns the image on the deployed site.
- [ ] A real order email shows the logo.

## Blockers

None in code; the asset is Ziad's.

## Open Questions

- Q1: Which logo file (size, background) should the email use? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
