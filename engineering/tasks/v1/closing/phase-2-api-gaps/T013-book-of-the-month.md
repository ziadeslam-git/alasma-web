# T013 · كتاب الشهر واختيار المحرر في الرئيسية

Status: In Progress Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan:

- "2026-12-14": ⏳ محتاج باك: كتاب الشهر واختيار المحرر.
- "2026-12-14: الاقتباسات وكتاب الشهر": ✅ «كتاب الشهر» بقى أول كتاب في الأكثر مبيعاً (قرار زياد). التقييم مش داخل في
  الحساب.
- "ملاحظات Ziad على الأدمن (2026-12-13)": ⏸ قرار Ziad: إخفاء أقسام الرئيسية الباهتة (كتاب الشهر، اختيار المحرر،
  اختيارات الفريق).
- "✅ FE-9 (2026-12-14)": النتيجة: ... كتاب الشهر واختيار المحرر بصفحة اختيار في الداشبورد ... لسه: "اختيارات فريق
  الأسمى" لسه قريباً (مفيش API).

## Implemented

Shipped in a693eae, on AlAsmaPro T003 (highlights):

- Home data reads `GET /highlights` (`HighlightsDto { bookOfTheMonth, editorsPick }`, each `HighlightDto { book,
title, text }`) with the home revalidate time and cache tag `highlights`; a failed call counts as "nothing chosen".
- Book of the month (hero): the owner's pick when there is one, else the first best seller; the pick's `title` and
  `text` replace the default heading and line.
- Editor's pick (`.spot` section): drawn only when the owner chose one, linking to the book; `home-editor-pick` is
  `live` and the section is hidden (not dimmed) when there is no pick.
- Team picks: still `soon`, inert and labelled (no API).
- Admin screen `/admin/highlights` (Content.Manage, "content" menu group): pick, save again or remove each slot
  through `GET /admin/highlights`, `PUT` / `DELETE /admin/highlights/book-of-the-month|editors-pick`; the chosen book
  titles come from the public `GET /highlights`; 422 `highlight_book_unavailable` for an unpublished book.

## Where

- `src/modules/home/api/get-home-data.ts` (`HOME_CACHE_TAGS.highlights`), `src/modules/home/types.ts`
  (`HomePick`, `HomeHighlights`), `home-showcase-section.tsx`, `home-soon-sections.tsx`, `home-view.tsx`.
- `src/shared/lib/revalidation/storefront-tags.ts` — the `highlights` tag.
- `src/app/(admin)/admin/highlights/page.tsx`, `src/modules/admin-highlights/` (`api/highlights-api.ts`,
  `components/admin-highlights-page.tsx`, `highlight-form.tsx`).
- `src/modules/admin-shell/nav/nav-config.ts` — `highlights` item and `BUILT_ADMIN_ROUTES`.
- Tests: `home-view.test.tsx` "drops the soon wrapper once a feature is live" (editor's pick heading),
  `get-home-data.test.ts` (highlights in every result), `admin-highlights-page.test.tsx` "saves the stored pick again
  and asks for a book on the empty one", `nav-filter.test.ts` (32 items).

## Acceptance

- [x] The editor's pick shows the API pick, or nothing when none — evidence: `home-view.test.tsx`.
- [x] The book of the month is the owner's pick, else the best seller — evidence: `home-showcase-section.tsx`.
- [ ] The e2e suite is green on main — not met: see Bugs.
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

- Q1 (pick or best seller) was settled by the FE-9 delivery: the pick, with the best seller as the fallback.
- Q2 (hide the faded sections) is settled in code for the editor's pick (hidden when empty); team picks stay inert
  "قريباً" until an API exists (V2, see [`v2/README.md`](../../../v2/README.md)).
- The comment beside `home-book-of-month` in `features.ts` still says "The best seller ... by the owner's decision";
  the component uses the pick first.
- Status stays In Progress only for the e2e expectation below; the feature code is complete.

## Bugs

- 2026-12-14 · The CI e2e job fails on main and on every PR: `e2e/catalog-polish.spec.ts` "B the home page keeps
  the frame sections with no API inert and labelled" still expects `home-book-of-month` and `home-editor-pick` to be
  inert soon gates → cause: a693eae made both live (and not drawn without data) but the spec was not updated → fix:
  update the spec's expectation; owned by the separate CI fix PR (proposed, waiting on Ziad). A fix on this branch
  (d7161ce) was reverted in 5008625 because test files are not edited here
  (`e2e/catalog-polish.spec.ts`) · status: Fixed (PR #2)
