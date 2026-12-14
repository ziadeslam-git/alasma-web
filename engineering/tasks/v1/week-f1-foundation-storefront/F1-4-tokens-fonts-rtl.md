# F1-4 · الألوان (tokens) والخطوط واتجاه RTL

Status: Done
Depends on: F1-2
Track: Wave 1 · Claude Code · صغيرة

## Required

**الهدف:** نظام التصميم في الكود.

**بيعتمد على:** F1.2

**اللي هيتنفذ:**

1. نقل `tokens.css` من التصميم.
2. الخطوط عبر `next/font/local` بملفات woff2 منزّلة جوه المشروع (عشان البناء يشتغل أوفلاين): Aref Ruqaa وIBM Plex Sans Arabic وAmiri، ووزن 800 يتوحّد على 700.
3. `lang="ar" dir="rtl"` وReset.

## Implemented

- Design tokens as CSS custom properties; reset and globals.
- Local fonts via `next/font/local` (woff2 in `src/assets/fonts`): Aref Ruqaa 400/700, IBM Plex Sans Arabic 400/500/600/700, Amiri 400/700, arabic + latin subsets, so the build works offline.
- Root layout `<html lang="ar" dir="rtl">`.

## Where

- `src/styles/tokens.css` — tokens
- `src/styles/tokens-site.css` — site tokens
- `src/styles/reset.css` — reset
- `src/styles/globals.css` — globals
- `src/shared/config/fonts.ts` — font declarations
- `src/assets/fonts` — woff2 files
- `src/app/layout.tsx` — `lang="ar" dir="rtl"`, font classes
- `src/app/(dev)/dev/tokens/page.tsx` — tokens preview

## Acceptance

- [x] الصفحة بتتبني أوفلاين والخطوط ظاهرة — evidence: local woff2 in `src/assets/fonts` + `src/shared/config/fonts.ts`

## Notes

- Old name (Notion): F1.4.
- Font preloading changed later by F1-80 (only Plex 400/700 Arabic preloaded).

Notion record:

**النتيجة:** اتنفذت.

## Bugs

None recorded.
