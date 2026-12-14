# V2-F04 · ترتيب «الأكثر شعبية» و«الأعلى تقييماً»

Status: To Do Depends on: —

## What

The two catalog sort options the API does not support (flags `sort-popular`, `sort-top-rated`).

## Why

- Open Questions §6: «الترتيب: … «الأكثر شعبية» و«الأعلى تقييماً» = قريباً».
- Design Coverage Audit §2.9 and Store row: «3 ترتيبات … = soon».
- V1 Closing Plan §5: «ترتيب الأكثر مبيعاً/شعبية/تقييماً». The best-seller and oldest sorts were built in V1
  ([T028](../v1/closing/T028-sort-and-language-filter.md)).

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/sort-select.tsx` lists `popular` and `top_rated` as disabled
options followed by the soon text; `GET /books` `sort` = `newest`, `price_asc`, `price_desc`, `title`, `bestseller`,
`oldest`.

## Acceptance Criteria

- [ ] Each option is selectable only when the API accepts its `sort` value and the real-API e2e passed.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: What does «الأكثر شعبية» rank by (views, wishlist, sales)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
