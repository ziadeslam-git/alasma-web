# Design system

How the approved design becomes code. Read this before any task that changes something visible. The binding text is
`CLAUDE.md` and `AGENTS.md`; this file maps where each piece lives.

## Order of authority

1. Owner decisions. They win over the frames; never "fix" them back or report them as a mismatch:
   - Store pages keep the cream page background `--bg`, not the frame's `--pg`.
   - A book card's cover fills the card; no white tile with an inset cover.
   - If porting a frame would undo an owner decision or remove something that exists, leave it and ask.
2. The frames `design/*.dc.html` with `design/site.css`, `mobile.css`, `account.css`, `admin.css`: the final design
   and the source code of every screen.
3. Tokens and shared components, used only where they equal the frame.

## Frames

- `design/` is read-only (it has `SHA256SUMS`); never edit, move, delete or import from it. ESLint, Prettier,
  Stylelint and TypeScript ignore it.
- Port, do not redesign: copy the frame's markup and CSS values region by region into TSX and CSS Modules, then wire
  data, routing, state and handlers. "Close enough" is a failure.
- Only missing API data and unavailable images may differ; each is named under Deviations in the task report.
- Navigation, buttons, navbar, sidebar and footer follow the frame's architecture. A target with no page or API yet
  is an inert "soon", never a fake page.
- Verify with a pixel diff: Playwright screenshots of frame and built page, same data, 390 and 1280 wide, inspected
  region by region.

| Frames (`design/<name>.dc.html`)                                                                                                                                                                                                        | Area                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `Main`, `Store`, `Product`, `Author`, `Authors`, `Bestsellers`, `Offers`, `Packages`, `Compare`, `Search`, `SearchBox`, `SearchEmpty`, `Events`, `EventDetail`, `About`, `Policies`, `Where`, `English`, `NotFound`, `Splash`, `Mobile` | Storefront                  |
| `Login`, `Register`, `Forgot`                                                                                                                                                                                                           | Sign-in                     |
| `Account`, `Profile`, `Addresses`, `Orders`, `OrderDetail`, `OrderSuccess`, `Cart`, `Checkout`, `Wishlist`, `Notifications`                                                                                                             | Customer area               |
| `Admin` + 39 `Adm*` (`AdmHome`, `AdmOrders`, `AdmOrder`, `AdmBooks`, `AdmBookEdit`, `AdmPermissions`, `AdmSettings`, …)                                                                                                                 | Dashboard                   |
| `EmailOrder`, `EmailMore`                                                                                                                                                                                                               | E-mails (backend templates) |
| `Components`                                                                                                                                                                                                                            | Component sheet             |

## Tokens

Imported once by `src/styles/globals.css`, in this order: `tokens.css`, `tokens-site.css`, `tokens-admin.css`,
`font-fallbacks.css`, `reset.css`. Components use only `var(--…)`.

| File                          | Source                                            | Holds                                                                                                                                                      |
| ----------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/tokens.css`       | Byte copy of `design/ds/al-asma/tokens.css`       | Scales, semantic colours (light + `[data-theme="dark"]`), spacing, radii, shadows, fonts, text classes. Never edited; copied again when the design changes |
| `src/styles/tokens-site.css`  | Verbatim `:root` values of `design/site.css`      | `--pg`, `--card`, `--soft`, `--hair`, `--g`, `--g-d`, `--g-t`, `--shadow-card`, `--title-mobile`, `--search-mark`, `--event-*`, `--home-*`                 |
| `src/styles/tokens-admin.css` | Exact values of `design/admin.css`, named by role | `--admin-page`, `--admin-frame`, `--admin-sheet`, `--admin-row-line`, `--admin-shadow*`, `--admin-search-*`, `--admin-star*`, …                            |

- Scales: `--green-50`…`--green-950`, `--cream-50`…`--cream-400`, `--brass-100`…`--brass-700`, `--red-100`,
  `--red-600`, `--red-700`, `--ink-900`.
- Semantic: `--bg`, `--surface`, `--surface-sunken`, `--surface-brand`, `--on-brand`, `--ink`, `--ink-muted`,
  `--ink-subtle`, `--line`, `--line-strong`, `--primary`, `--primary-hover`, `--on-primary`, `--accent`, `--on-accent`,
  `--accent-soft`, `--accent-ink`, `--discount`, `--on-discount`, `--discount-ink`, `--success-ink`, `--success-soft`,
  `--danger-ink`, `--danger-soft`, `--focus-ring`, `--star`, `--chip-bg`, `--overlay`, `--stage-*`.
- Spacing: `--space-1` 4px, `-2` 8, `-3` 12, `-4` 16, `-5` 20, `-6` 24, `-8` 32, `-10` 40, `-12` 48, `-16` 64,
  `-20` 80. Radius: `--radius-xs` 3px, `-sm` 6, `-md` 10, `-lg` 16, `-xl` 24, `-pill` 999.
- Shadows: `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-book`, `--shadow-book-lift`.
- A frame value with no equal token gets a new token with the exact value, named in the report.
- The dark theme exists in `tokens.css`; no page sets `data-theme` (only `/dev/tokens` reads it).

## Typography

| Variable         | Family               | Weights            | Use                  |
| ---------------- | -------------------- | ------------------ | -------------------- |
| `--font-display` | Aref Ruqaa           | 400, 700           | Display and headings |
| `--font-sans`    | IBM Plex Sans Arabic | 400, 500, 600, 700 | Body and UI          |
| `--font-reading` | Amiri                | 400, 700           | Quotes and excerpts  |

- Self-hosted woff2 in `src/assets/fonts`, loaded with `next/font/local` in `src/shared/config/fonts.ts`; never
  `next/font/google` or a Google Fonts URL. CSS uses the variables, never a literal family name. 700 is the maximum.
- The only global text classes (from `tokens.css`):

| Class                                    | Size / line-height / weight                    |
| ---------------------------------------- | ---------------------------------------------- |
| `display-xl`, `display-lg`, `display-md` | 64 / 1.35, 44 / 1.4, 32 / 1.45 · 700 · display |
| `h1`, `h2`, `h3`, `h4`                   | 36, 28, 22 · 700; 18 · 600 · sans              |
| `body-lg`, `body`, `body-sm`             | 18 / 1.8, 16 / 1.75, 14 / 1.7 · 400            |
| `caption`, `label`                       | 12 / 1.6 · 500, 14 / 1.4 · 600                 |
| `price-lg`, `price`                      | 28, 18 / 1.2 · 700                             |
| `quote`, `excerpt`                       | 22, 18 / 2 · 400 · reading                     |

## RTL and CSS rules

- `<html lang="ar" dir="rtl">` in the root layout; `globals.css` sets `direction: rtl`.
- Logical properties only (`margin-inline-start`, `inline-size`, `inset-inline-end`), never left/right
  (Stylelint `csstools/use-logical`).
- No hex outside the three token files (Stylelint `color-no-hex`, ESLint), no `!important`.
- Breakpoints are the literals `760px` and `1000px`.
- CSS Modules next to the component (`*.module.css`). Touch targets 44px where the frame allows.

## Components (`src/shared/ui`)

| Group      | Components                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Actions    | `Button` (variants `primary`, `outline`, `ghost`, `soft`; sizes `sm`, `md`, `lg`; icons, loading), `ButtonLink`, `RetryButton` |
| Forms      | `Field` (label, hint, error context), `Input`, `Select`, `Textarea`                                                            |
| Feedback   | `Toast` (`ToastProvider`), `Skeleton`, `Spinner`, `UploadOverlay`, `EmptyState`                                                |
| Time       | `Countdown` (the `.cd` boxes of `Offers.dc.html`: time left to `discountEndsAt`, browser only, gone when time is up)           |
| Overlays   | `Modal`, `Drawer`, both on one `OverlayDialog` (native `<dialog>`, shared scroll lock)                                         |
| Navigation | `Breadcrumbs`, `Pagination`                                                                                                    |
| Media      | `Icon` (65 icons generated from `design/site.css` by `scripts/extract-icons.mjs`), `SafeImage`, `BookCover`                    |
| Gating     | `FeatureGate`, `Soon`, `FeatureLink`, `SoonCheckbox`                                                                           |

| Dashboard (`src/shared/ui/admin`) | Components                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `data-table`                      | `DataTable`, `FilterBar`, `DateRangePicker`, `TablePagination` (10, 25, 50, 100), `useTableUrlState`      |
| `form`                            | `useAdminForm`, `FormBanner`, `MoneyInput`, `DateInput`, `MultiSelect`, `RichHtmlField`, validation rules |
| dialogs                           | `ConfirmDialog`, `ConflictDialog` (409 / 412)                                                             |
| others                            | `ImageUploader`, `StatusPill`, `StickySaveBar` + unsaved-changes guard                                    |

Layout (`src/shared/layout`): `SiteShell` (only `<main>`), `SiteHeader`, `SiteFooter`, `MobileNav`, `PageFrame`,
`BrandLoader`, `NavigationLoader`, `SplashOverlay`, status pages. Feature components (e.g. catalog `BookCard`) live in
their module's `components/`.

- Before making a component, check these tables and the module's own `components/`.
- Reuse a shared component only when it renders the frame's exact markup and values; otherwise restyle or replace it
  and say so. Do not write a third dialog: extend `OverlayDialog`.
- Presentational components stay Server Components; `'use client'` only on the file that needs it.

## The Soon rule

Anything in a frame that V1 does not support is dimmed and inert with «قريباً»: one entry in
`src/shared/config/features.ts` (`live`, `soon` or `hidden`), rendered through `FeatureGate`. No fake data, no API
call, no live link. `hidden` renders nothing. The full lists are in [BRD](../BRD.md#v1-scope).

## Known gaps

- The modal close button is `Button` size `sm` (`min-block-size: calc(var(--space-10) - 2px)`, 38px), under the 44px
  target; flagged in the restyle review of 2026-11-27.
- Orders list rich cards and a books count on author cards wait for backend fields (`AuthorListItemDto` has `id`,
  `name`, `photoUrl`, `shortBio`, `slug` only).
