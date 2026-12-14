# V2-21 · سبب رفض التقييم

Status: To Do Depends on: AlAsmaPro V2-21
Pair: AlAsmaPro V2-21

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): سبب رفض التقييم. Frontend side: the reject action in `/admin/reviews`
asks for a reason and the stored reason is shown.

## Why

- Week F3: «⛔ بره الأسبوع: … رفض تقييم بسبب»؛ مهمة 28: «`reject` لازم body (`{}`). سبب الرفض ما بيتخزنش (V2) ← مفيش
  حقل سبب» و«خارج المهمة: سبب رفض (V2)».

## How

Not planned yet.

From code (c225f6b):

- `src/modules/admin-reviews/api/reviews-api.ts` `rejectAdminReview` sends `body: {}` ("The reason is optional and
  the page does not ask for one"); bulk reject is `POST /api/v1/admin/reviews/bulk`.
- Contract: `RejectReviewRequest { reason? }`, "at most 500 characters … the reason is not stored"; `AdminReviewDto`
  has no reason field.

## Acceptance Criteria

- [ ] The reject dialog sends the reason, and the stored reason shows where AlAsmaPro V2-21 returns it.

## Blockers

- AlAsmaPro V2-21 not built: the reason is not stored or returned.

## Open Questions

- Q1: Is the reason required or optional? -> Answer: unanswered (Ziad)
- Q2: Who sees it: the admin list only, or the customer too? -> Answer: unanswered (Ziad)
- Q3: Does bulk reject take one reason for all? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
