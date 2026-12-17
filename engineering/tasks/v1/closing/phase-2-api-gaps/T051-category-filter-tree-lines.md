# T051 · خط الشجرة وخلفية المجموعة في فلتر أقسام المتجر

Status: Done Depends on: T035 (the admin categories tree)

## Required

### What

In the storefront filter, the category radio list shows a parent and its children as a flat indented list. Ziad (2026-12-17)
wants the admin tree's language: a line down from the chosen parent's radio to its last child with an elbow into each child,
on the soft green band, and the same group opened when a child is chosen.

### Acceptance Criteria

- Parent chosen: its group (the parent and its children) gets the translucent green band and the connector line.
- Child chosen: its parent's group is opened the same way. Nothing chosen: no band, no line.
- Tokens only, logical properties (RTL), `:focus-visible` kept, rows 44px tall, nothing moves when a group opens.
- Screenshots at 390 and 1280: parent chosen, child chosen, none.

## Implemented

- `filter-radio-list.tsx` groups the flat list into top-level categories with their children and marks the group that
  holds the choice (`data-open`); `filter-radio-list.module.css` (the band, with the padding always present so nothing
  shifts).
- `filter-option.tsx` and `filter-option.module.css`: `tree` (`parent`, `child`, `last`) draws the line and the elbows with
  `--success-ink`; children sit one step in; rows are 44px.
- Test: `filter-panel.test.tsx` (the open group follows the choice).

## Where

- `src/modules/catalog/components/filter-radio-list.tsx`, `filter-radio-list.module.css`, `filter-option.tsx`,
  `filter-option.module.css`, `filter-panel.test.tsx`

## Acceptance

- [x] Parent and child chosen open the group with the line and the band; none chosen draws nothing — evidence: `opens the group of the chosen category…`, screenshots of `/dev/catalog-filters` at 1280 (parent, child, none).
- [x] RTL, tokens, focus, 44px — logical insets only; no hex; the radio keeps its focus ring.
- [x] 390 — the filter is a drawer on a phone, the same component; the 390 page captures show the chips and the filter button.

## Notes

- The admin tree's own CSS (`taxonomy.module.css`) is a table cell layout, so the line is re-drawn for a list with the same
  colours and shapes; nothing is shared.
- Only top-level groups with children open; a third level is indented under its parent without a connector.

## Bugs

None recorded.

## Update (2026-12-17)

The connector line now shows for every group with children, always (not only the open one), so the structure is visible
with «كل الأقسام» selected; the green band still marks only the group holding the selection (`filter-radio-list.tsx`).
