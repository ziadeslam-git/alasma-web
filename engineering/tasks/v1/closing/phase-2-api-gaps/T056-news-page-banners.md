# T056 · البانرات داخل صفحة الأخبار

Status: Done Depends on: Ziad's approval (given 2026-12-18)

## Required

### What

Ziad (2026-12-17): the banners are shown inside the News page (`/events`, the «الأخبار» tab), not on the home. A design proposal
(screenshots at 1280 and 390, made with the project tokens, no code in the app) is waiting for his approval.

### The proposal

- Under the page title and the tabs: one banner slider (`GET /banners`: image, alt, button text, link), full width, radius 24px,
  minimum height 300px (230px on a phone), dark green overlay, headline in the display font, one button, dots at the
  inline start, round arrows on the sides (hidden on a phone, swipe instead).
- Then «آخر الأخبار»: a 3-column grid of news cards (one column on a phone).
- Shown only on the «الأخبار» tab and when the API returns at least one banner; nothing renders otherwise.
- Behind the flag `news-banners` (`soon` until approved); `home-banners` stays `soon` and is retired.

### Acceptance Criteria (after approval)

- Real data from `GET /banners`; the slider is keyboard and touch usable, pauses on hover and focus, respects reduced motion;
  44px targets; CSS Modules with tokens only; screenshots at 390 and 1280 with real data.

## Implemented

Ziad approved the proposal on 2026-12-18: no autoplay, the slider sits under the news tabs. He will judge the look on the live
site and may change it.

- `NewsBannerSlider` (client): a scroll-snap track, round arrows (hidden on a phone, swipe instead), dots with 44px targets,
  the slide in view read from the scroll position, reduced motion respected, a button only when the banner has a safe link
  and a button text. One banner shows no arrows or dots.
- `getNewsBanners()` reads `GET /banners` (tag `banners`, 300s); any failure means no banners, never an error page.
- `EventsView` draws it under the tabs on the `news` tab only, and the page asks for banners only on that tab.
- Flag `news-banners` is `live` (backend flag `Marketing.Banners` maps to it too); `home-banners` stays `soon`.
- Tests: slider behaviour, tab gating, the data function, the features list.

## Deviations

- The banner headline is the banner's `alt` (the API gives the title only as `alt`). The proposal's 3-column news grid
  already exists on the page.

## Open Questions (answered)

- Autoplay on or off? (safest: off, manual with dots and arrows)
- Does the banner replace the page header image or sit under the tabs? (proposal: under the tabs)

## Bugs

None recorded.
