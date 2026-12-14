# V2-F05 · فلاتر نوع الغلاف والتقييم وعدّادات الفلاتر

Status: To Do Depends on: —

## What

The cover-type and rating filter groups and the counts beside each filter option (flags `filter-cover-type`,
`filter-rating`, `filter-facet-counts`).

## Why

- Open Questions §6: «الفلاتر: … اللغة ونوع الغلاف والتقييم وعدد النتائج جنب كل خيار = قريباً». The language filter
  was built in V1 ([T028](../v1/closing/T028-sort-and-language-filter.md)).
- Design Coverage Audit §2.9: «فلاتر اللغة والغلاف والتقييم، عدّادات الفلاتر».
- V1 Closing Plan §5: «فلاتر اللغة والغلاف والتقييم».

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/soon-filter-groups.tsx` renders the three through `FeatureGate`
with `whenSoon="hide"` (Task 76) and no options. `GET /books` has no cover-type, rating or facet-count parameter.

## Acceptance Criteria

- [ ] Each group shows only options and counts the API returns.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Rating filter: minimum stars, from approved reviews? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
