# T008 · روابط سوشيال المؤلف في صفحة المؤلف في المتجر

Status: Done Depends on: —

## What

From the plan, "📌 لسه مفتوح": روابط سوشيال المؤلف بتتحفظ ولسه مش ظاهرة في صفحة المؤلف في المتجر.
Related delivery: فورم المؤلف: خانات روابط السوشيال (رابط لكل موقع).

## Why

The admin form saves the links, but readers never see them.

## How

Already in place at a693eae: the admin form saves social links (`src/modules/admin-taxonomy/lib/author-form.ts`), and
`AuthorDetailsDto.socialLinks` is in the contract. `src/modules/authors/components/author-view.tsx` does not render
it; `author-view.test.tsx` only sets `socialLinks: null` in its fixture.

Steps: render the links (one icon link per site, `rel="noopener noreferrer"`, safe https only) in `author-view.tsx`;
tests for present, empty and unsafe links; screens at 390 and 1280.

## Acceptance Criteria

- [x] Links show when present; nothing shows when empty. Evidence: `authors/components/author-links.test.tsx` (a88391c).
- [x] Screens at 390 and 1280 (2026-12-14, mock data).

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
