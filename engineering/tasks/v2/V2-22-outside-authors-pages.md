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
- Main spec (client document, صفحات المؤلفين): «لا تُنشأ صفحات مؤلفين مستقلة لمؤلفي الكتب التابعة لدور النشر الأخرى ضمن
  النطاق الحالي.» (V1 scope).
- Main spec (V2 page): «صفحات مؤلفين من خارج الدار (FR-AUT-05).»
- Main spec (V1 page, إضافات بعد حسم الأسئلة): «اسم مؤلف الدار رابط لبروفايله، ومؤلف الخارج نبذة فقط».

## How

Not planned yet.

From code (c225f6b):

- `src/modules/authors/api/authors.ts` returns `null` on 400/404; `src/app/(site)/authors/[slug]/page.tsx` then calls
  `notFound()`.
- `src/modules/catalog/components/book-details-view.tsx` links the book's authors through
  `FeatureGate feature="catalog-authors"`.
- Contract: `GET /authors` takes `page` and `pageSize` only; `AuthorDetailsDto` has no house/outside marker.

### Screens and API

| Screen / route            | Component(s)                                       | Endpoint (METHOD path)                     | Fields shown (from the response)                                                       | States                |
| ------------------------- | -------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- | --------------------- |
| Authors list · `/authors` | `authors-view.tsx`, frame `design/Authors.dc.html` | `GET /api/v1/authors` (`page`, `pageSize`) | `AuthorListItemDto`: `name`, `slug`, `photoUrl`, `shortBio`; outside authors here = Q1 | loading; empty; error |

| Screen / route                  | Component(s)                                                            | Endpoint (METHOD path)       | Fields shown (from the response)                                                                                                   | States                                                     |
| ------------------------------- | ----------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Author page · `/authors/[slug]` | `src/app/(site)/authors/[slug]/page.tsx`, frame `design/Author.dc.html` | `GET /api/v1/authors/{slug}` | `AuthorDetailsDto`: `name`, `photoUrl`, `shortBio`, `fullBio`, `socialLinks`, `books` (`BookCardDto`); a house/outside marker = Q3 | 404 → `notFound()` (today for every outside author); error |

| Screen / route                         | Component(s)            | Endpoint (METHOD path)     | Fields shown (from the response)                                                                        | States                                                                                          |
| -------------------------------------- | ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Book page author box · `/books/[slug]` | `book-details-view.tsx` | `GET /api/v1/books/{slug}` | `BookDetailsDto.authors` (`BookAuthorDto`): `name`, `pageSlug` (link only when set), `shortBio`, `role` | soon: none (`catalog-authors` live); an outside author shows the bio only until AlAsmaPro V2-22 |

## Acceptance Criteria

- [ ] An outside author's page renders from `design/Author.dc.html` once AlAsmaPro V2-22 returns it.

## Blockers

- AlAsmaPro V2-22 not built.

## Open Questions

- Q1: Do outside authors appear in `/authors`, or only through a link from their book? -> Answer: unanswered (Ziad)
- Q2: Same page as a house author, or a lighter one? -> Answer: unanswered (Ziad)
- Q3: Does `AuthorDetailsDto` or `AuthorListItemDto` gain a marker for outside authors, and under which name? AlAsmaPro
  V2-22 names none (the entity has `IsHouseAuthor`, `HasPage`). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
