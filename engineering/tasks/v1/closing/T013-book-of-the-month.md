# T013 · كتاب الشهر واختيار المحرر في الرئيسية

Status: To Do Depends on: —

## What

From the plan:

- "2026-12-14": ⏳ محتاج باك: كتاب الشهر واختيار المحرر.
- "2026-12-14: الاقتباسات وكتاب الشهر": ✅ «كتاب الشهر» بقى أول كتاب في الأكثر مبيعاً (قرار زياد). التقييم مش داخل في
  الحساب.
- "ملاحظات Ziad على الأدمن (2026-12-13)": ⏸ قرار Ziad: إخفاء أقسام الرئيسية الباهتة (كتاب الشهر، اختيار المحرر،
  اختيارات الفريق).

## Why

The home design has both sections.

## How

Already in place at 3e4c54d: `home-book-of-month` is `live` and shows `data.bestSellers.items[0]`
(`src/modules/home/components/home-showcase-section.tsx`); `home-editor-pick` and `home-team-picks` are `soon`.
The backend now has `GET /highlights` and `/admin/highlights/book-of-the-month|editors-pick` (AlAsmaPro T003), which
the frontend contract does not have yet.

Next, after Q1: `pnpm api:sync`, wire the editor's pick (and the book of the month if Q1 says so) and the admin
screen to pick them.

## Acceptance Criteria

- [ ] The editor's pick shows the API pick, or stays hidden when none.
- [ ] The book of the month follows Q1.

## Blockers

None.

## Open Questions

- Q1: Book of the month: keep "first best seller", or use the owner's pick from `/highlights`? -> Answer:
  unanswered (Ziad)
- Q2: Hide the faded home sections (editor's pick, team picks) until they have data? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
