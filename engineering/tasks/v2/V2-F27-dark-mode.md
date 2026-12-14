# V2-F27 · الوضع الداكن

Status: To Do Depends on: —

## What

Follow the device light or dark setting and let the customer switch it by hand, keeping the choice.

## Why

- Main spec (client document, الوضع الفاتح والداكن): «يتبع الموقع إعدادات الوضع المفضّل في جهاز العميل تلقائيًا عند
  الزيارة، مع إتاحة التبديل اليدوي بين الوضع الفاتح والداكن من داخل الموقع.»
- Main spec (V1 page, §7 بانتظار قرار Ziad): «Dark Mode (رخيص لاحقاً لأن الـ Tokens دلالية)».

## How

Not planned yet.

From code (5008625):

- `src/styles/tokens.css` already has `:root,[data-theme="light"]` and `[data-theme="dark"]` sets; nothing in `src/`
  sets `data-theme`.
- No flag in `features.ts`; no frame.

### Screens and API

| Screen / route                             | Component(s)                   | Endpoint (METHOD path)                                   | Fields shown (from the response) | States                                           |
| ------------------------------------------ | ------------------------------ | -------------------------------------------------------- | -------------------------------- | ------------------------------------------------ |
| Theme switch · site header (and admin, Q1) | `site-header.tsx` (new toggle) | none: frontend only (device setting and a stored choice) | —                                | no flash of the wrong theme on load; no flag yet |

## Acceptance Criteria

- The site follows the device setting on first visit and keeps a manual choice.
- Every screen passes contrast checks in both themes.

## Blockers

- No endpoint needed. No frame (Q2).

## Open Questions

- Q1: Admin dashboard too, or the public site only? -> Answer: unanswered (Ziad)
- Q2: Where does the switch sit (no frame)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
