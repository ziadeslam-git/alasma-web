# T056 · البانرات داخل صفحة الأخبار

Status: Blocked Depends on: Ziad's approval of the design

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

## Open Questions

- Autoplay on or off? (safest: off, manual with dots and arrows)
- Does the banner replace the page header image or sit under the tabs? (proposal: under the tabs)

## Bugs

None recorded.
