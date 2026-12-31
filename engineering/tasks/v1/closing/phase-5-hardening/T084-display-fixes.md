# T084 · تصليحات العرض

Status: Done
Depends on: none

## Required

### What

1. The home page had the bluish `--pg` background; the owner's decision is the cream `--bg` on every store page.
2. The discount ribbon covered the medal of the house on book cards.
3. On the authors page a card with initials put the name higher than a card with a photo.
4. Fields of one row lost their alignment when one of them had a message.

### Acceptance Criteria

- Checked in the browser at 390 and 1280, with no horizontal overflow.

## Implemented

- `home-view.module.css` and the wave of `manifesto-hero.module.css` use `--bg`.
- `HouseMedal` has `hasRibbon`: the medal sits right under the ribbon.
- `authors.module.css`: the initials take the height of a photo. The 180px photo itself is an owner decision (Task 81).
- `field.module.css`: content starts at the top and never grows past its column.

## Deviations

- The account area keeps the frame's `--pg`.

## Bugs

None recorded.
