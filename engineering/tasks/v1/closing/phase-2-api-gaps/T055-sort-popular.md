# T055 · تشغيل ترتيب «الأكثر رواجاً» في الكتالوج

Status: Done Depends on: —

## Required

### What

The catalog sort option «الأكثر رواجاً» (`sort-popular`, `soon` today) now has an API value: `GET /books?sort=bestseller`
(found in the contract during the «قريباً» audit, [soon-audit](../soon-audit.md)). Turn it on.

### Acceptance Criteria

- The option is selectable, the URL carries the sort, the list changes with the API's order, no client-side ranking.
- `sort-popular` is `live` only when this works end to end; `sort-top-rated` stays `soon`.

## Implemented

- `parseCatalogParams` already knew `bestseller`, and the select already had a live «الأكثر مبيعاً» option with the same
  value. Two options for one API order would be a duplicate, so the select now has ONE option, `bestseller`, labelled
  «الأكثر رواجاً» (Ziad's wording), behind `sort-popular` (now `live`). The old disabled «الأكثر شعبية» option and the
  `bestSelling` text are gone. `sort-top-rated` stays `soon`.
- No client-side ranking: the URL carries `sort=bestseller` and the list is the API's order.
- The dev «Soon» demo section now uses `sort-top-rated` (it demoed `sort-popular`).
- Tests: the select (the option is enabled and navigates to `?sort=bestseller`, the top-rated option stays disabled) and the
  features list.

## Deviations

- The design lists both «الأكثر شعبية» and «الأكثر مبيعاً»; the API has one order for both, so they are one option.

## Open Questions (answered)

## Bugs

None recorded.
