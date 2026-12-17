# T052 · إعادة تصميم قايمة الحساب

Status: Done Depends on: T045

## Required

### What

The menu opened from the avatar was a side drawer with three plain text links and a grey sign-out button. Ziad
(2026-12-17) asked for a professional one in the project's visual language: a small card under the avatar on a desktop, a
bottom sheet with the same content on a phone.

### Acceptance Criteria

- Desktop (above 1000px): a card anchored under the avatar: name and e-mail on top, rows with icons and hover and current
  states (حسابي، طلباتي، عناويني، كتبي، المفضلة), a divider, and a quiet danger sign-out. Closes on Escape (focus back to the
  avatar), on a press outside and on a link.
- Phone (1000px and below): the same content in a bottom sheet (the shared `Drawer` `variant="sheet"`: focus trap, Escape,
  backdrop, focus return). Rows are 44px.
- An item whose feature is not live is left out (`FeatureGate`, `whenSoon="hide"`).
- Screenshots: desktop open, phone open.

## Implemented

- `account-menu.tsx`: the avatar toggles the card (`aria-expanded`); on a phone it opens the sheet. `useMediaQuery`
  (`src/shared/hooks/use-media-query.ts`) picks the form.
- `account-menu-content.tsx` (shared body) and `account-menu.module.css` (the card, rows, current state, danger sign-out);
  the old `.accountMenu` rule is gone from `account.module.css`.
- Tests: `account-menu.test.tsx` (the card and its links, Escape and outside press, the phone sheet).

## Where

- `src/modules/account/components/account-menu.tsx`, `account-menu-content.tsx`, `account-menu.module.css`
- `src/shared/hooks/use-media-query.ts`

## Acceptance

- [x] Desktop card and phone sheet with the same content — evidence: screenshots at 1280 and 390, `account-menu.test.tsx`.
- [x] Escape, outside press, focus return, focus trap on the sheet — evidence: `closes on Escape…`; the sheet is the shared Drawer.
- [x] Live features only — the my-books and wishlist rows come from `FeatureGate`.

## Notes

- The site header hides its actions row (avatar included) at 1000px and below, so on a real phone the account is reached
  from the bottom tab «حسابي»; the sheet is for widths where the avatar shows with the 1000px rule, and was captured at 390
  by forcing the row visible. Showing the avatar on a phone is a separate header decision (not made here).
- No frame draws this menu; it follows the account sidebar's rows and tokens.

## Bugs

None recorded.
