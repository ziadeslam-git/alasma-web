# V2-22 · صفحات مؤلفين من خارج الدار (FR-AUT-05)

Status: To Do Depends on: AlAsmaPro V2-22
Pair: AlAsmaPro V2-22

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): صفحات مؤلفين من خارج الدار (FR-AUT-05). Frontend side: the author
pages and links for authors who are not house authors.

## Why

- Roadmap Sprint 1 T2: «المؤلفون `/authors` و`/authors/[slug]` · مؤلفو الدار فقط».
- Roadmap (B1-fix، رد الباك إند): «`GET /authors/{slug}` بيرجّع 404 لغير مؤلفي الدار و`/authors` بيرجّع مؤلفي الدار
  بس».

## How

Not planned yet.

From code (c225f6b):

- `src/modules/authors/api/authors.ts` returns `null` on 400/404; `src/app/(site)/authors/[slug]/page.tsx` then calls
  `notFound()`.
- `src/modules/catalog/components/book-details-view.tsx` links the book's authors through
  `FeatureGate feature="catalog-authors"`.
- Contract: `GET /authors` takes `page` and `pageSize` only; `AuthorDetailsDto` has no house/outside marker.

## Acceptance Criteria

- [ ] An outside author's page renders from `design/Author.dc.html` once AlAsmaPro V2-22 returns it.

## Blockers

- AlAsmaPro V2-22 not built.

## Open Questions

- Q1: Do outside authors appear in `/authors`, or only through a link from their book? -> Answer: unanswered (Ziad)
- Q2: Same page as a house author, or a lighter one? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
