# T055 · تشغيل ترتيب «الأكثر رواجاً» في الكتالوج

Status: Ready Depends on: —

## Required

### What

The catalog sort option «الأكثر رواجاً» (`sort-popular`, `soon` today) now has an API value: `GET /books?sort=bestseller`
(found in the contract during the «قريباً» audit, [soon-audit](../soon-audit.md)). Turn it on.

### Acceptance Criteria

- The option is selectable, the URL carries the sort, the list changes with the API's order, no client-side ranking.
- `sort-popular` is `live` only when this works end to end; `sort-top-rated` stays `soon`.

## Open Questions

- Does `parseCatalogParams` already know `bestseller`? Check before writing code.

## Bugs

None recorded.
