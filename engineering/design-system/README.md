# Design system - alasma-web

Read this before any task that changes something visible. `CLAUDE.md` and `AGENTS.md` hold the binding rules; this
file tells you where each piece lives.

Notion: "Design -> Code Migration" (https://app.notion.com/p/3fdd82e864288173807bd71f4c11f439) and "Components
Inventory".

## The order of authority

1. Owner decisions (they win over the frames, never "fix" them back):
   - Store pages keep the cream page background `--bg`, not the frame's `--pg`.
   - A book card's cover fills the card; no white tile with an inset cover.
2. The design frames `design/*.dc.html` with `design/*.css`: the final design and the source code of every screen.
3. Tokens and shared components, used only where they equal the frame.

## Frames are code to port

- Copy the frame's markup and CSS values region by region into CSS Modules and TSX, then wire data, routing and state.
- Never redesign or "build then compare". The only allowed differences are missing API data and unavailable images,
  each named under Deviations in the report.
- Verify with a pixel diff of frame vs built page, same data, at 390 and 1280, region by region.
- `design/` is read-only. Never edit or import a frame.

| Frames                                                                                                                                                                                                                                  | Area                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `Main`, `Store`, `Product`, `Author`, `Authors`, `Bestsellers`, `Offers`, `Packages`, `Compare`, `Search`, `SearchBox`, `SearchEmpty`, `Events`, `EventDetail`, `About`, `Policies`, `Where`, `English`, `NotFound`, `Splash`, `Mobile` | Storefront                 |
| `Login`, `Register`, `Forgot`                                                                                                                                                                                                           | Sign-in                    |
| `Account`, `Profile`, `Addresses`, `Orders`, `OrderDetail`, `OrderSuccess`, `Cart`, `Checkout`, `Wishlist`, `Notifications`                                                                                                             | Customer area              |
| `Adm*` (about 40 frames)                                                                                                                                                                                                                | Dashboard                  |
| `EmailOrder`, `EmailMore`                                                                                                                                                                                                               | Emails (backend templates) |
| `Components`                                                                                                                                                                                                                            | Component sheet            |

Shared CSS from the design: `design/site.css`, `account.css`, `admin.css`, `mobile.css`.

## Tokens

- `src/styles/tokens.css` is a byte copy of `design/ds/al-asma/tokens.css`. Never edit it; copy it again when the
  design changes. `src/styles/tokens-site.css` holds the verbatim `:root` values from `design/site.css` that the token
  file lacks.
- Colour scales: green, cream, brass, red, ink. Semantic tokens: `--bg`, `--surface`, `--primary`, `--accent`,
  `--discount`, `--star` and the rest. Light and dark themes.
- Spacing `--space-1` to `--space-20`, radius `xs` to `pill`, three font families.
- Text classes are the only global text styles: `display-xl/lg/md`, `h1`..`h4`, `body-lg`, `body`, `body-sm`,
  `caption`, `label`, `price-lg`, `price`, `quote`, `excerpt`.
- A frame value with no equal token gets a new token with the exact value, named in the report.

## Fonts

Self-hosted woff2 loaded in `src/shared/config/fonts.ts`. Weight 700 is the maximum.

| Family               | Weights            | Use                  |
| -------------------- | ------------------ | -------------------- |
| Aref Ruqaa           | 400, 700           | Display and headings |
| IBM Plex Sans Arabic | 400, 500, 600, 700 | Body and UI          |
| Amiri                | 400, 700           | Quotes and excerpts  |

## CSS rules

Logical properties only, no hex, no `!important`, breakpoint literals only `760px` and `1000px`, CSS Modules plus
tokens.

## Shared components (`src/shared/ui`)

| Group                 | Components                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| Basics                | `button`, `input`, `field`, `icon`, `progress`, `skeleton`, `toast`, `retry-button`, `safe-image`             |
| Layout and navigation | `breadcrumbs`, `pagination`, `empty-state`, `soon`                                                            |
| Overlays              | `modal`, `drawer`, `overlay`                                                                                  |
| Catalog               | `book-cover`                                                                                                  |
| Dashboard (`admin/`)  | `confirm-dialog`, `conflict-dialog`, `data-table`, `form`, `image-uploader`, `status-pill`, `sticky-save-bar` |

Before making a component, check this table and the module's own `components/`. Reuse a shared component only if it
renders the frame's exact markup and values; otherwise restyle or replace it and say so.

## The Soon rule

Anything in a frame that V1 does not support is dimmed and inert with "قريباً": one entry in
`src/shared/config/features.ts` (`live`, `soon` or `hidden`), rendered through `FeatureGate`. No fake data, no API
call, no live link.
