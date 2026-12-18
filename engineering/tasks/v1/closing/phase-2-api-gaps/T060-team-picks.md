# T060 · ترشيحات الفريق: اختيار الكتب من الأدمن وعرضها في الرئيسية

Status: Done Depends on: backend T045 (`PUT /admin/highlights/team-picks`, `teamPicks` in `GET /highlights`)

## Required

### What

Ziad (2026-12-18): the home section «اختيارات فريق الأسمى» shows the books the owner chooses in the admin, like the book of
the month.

### Acceptance Criteria

- The admin highlights screen has a team picks panel: add a book, arrange the order, remove, save (the whole list in one `PUT`,
  at most 12, no repeats; an empty list clears it).
- The home section draws the chosen books in that order and is not drawn when none are chosen; `home-team-picks` is `live`.

## Implemented

- `api:sync` brought the contract: `PUT /admin/highlights/team-picks {bookIds}`, `teamPicks` ids in `GET /admin/highlights`,
  book cards in `GET /highlights`.
- Admin: `TeamPicksForm` in `admin-highlights` (book picker, up, down, remove, save, the 12 limit); titles come from the public
  answer, and a book the public answer leaves out (not published) shows as its id.
- Home: `HomeTeamPicks` draws a card per book (cover, title, authors) linking to the book; the placeholder texts are gone.
- Tests: admin panel (order, add, save body), home section (order, hidden when empty), features list.

## Deviations

- The frame's «pick quote» line shows the authors, since a team pick has no text of its own in the API.

## Bugs

None recorded.
