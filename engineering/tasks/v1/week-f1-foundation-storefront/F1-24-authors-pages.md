# F1-24 · المؤلفون وصفحة المؤلف

Status: Done
Depends on: F1-20
Track: Wave 6 · Codex (B1، الحزمة A) · متوسطة

## Required

**الهدف:** صفحات مؤلفي الدار.

**بيعتمد على:** F1.13a

**اللي هيتنفذ:** `src/modules/authors`، القائمة (`GET /authors` مقسّمة)، والتفاصيل بوصفة قرار 10 (`AuthorDetailsDto` فيها `books`)، وmetadata، و`/dev/authors`.

## Implemented

- `/authors` and `/authors/[slug]` (revalidate 300); `getAuthors` returns `{ status: ok | error }` (F1-67), `getAuthor`, `getAuthorBooks`; `AuthorsView`, `AuthorView`, `AuthorCard`, `AuthorAvatar`.

## Where

- `src/app/(site)/authors/page.tsx` — index
- `src/app/(site)/authors/[slug]/page.tsx` — author page (+ test)
- `src/modules/authors/api/authors.ts` — data (+ test)
- `src/modules/authors/components/authors-view.tsx` — index view (+ test)
- `src/modules/authors/components/author-view.tsx` — author view (+ test)
- `src/modules/authors/components/author-avatar.tsx` — avatar (+ test)
- `e2e/authors.spec.ts` — e2e
- `e2e/authors-dev.spec.ts` — e2e

## Acceptance

- [x] الاختبارات وaxe وe2e — evidence: `authors-view.test.tsx`, `author-view.test.tsx`, `e2e/authors.spec.ts`

## Notes

- Old name (Notion): F1.15a.

Notion record:

**النتيجة:** اتنفذت. الباك إند أكد: `GET /authors/{slug}` بيرجّع 404 لمؤلف مش من مؤلفي الدار و`/authors` بيرجّع مؤلفي الدار بس، فمش محتاجين `isHouseAuthor`. الـ build: `ƒ /authors` و`● /authors/[slug]`. اتصلحت صفحة المعاينة (كان ناقصها `<main>`).

## Bugs

None recorded.
