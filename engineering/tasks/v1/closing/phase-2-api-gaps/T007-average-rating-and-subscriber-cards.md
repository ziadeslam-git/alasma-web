# T007 · كارت متوسط التقييم وكارت المشتركين في النشرة (F-B1 · F-B2)

Status: Done Depends on: — Track: V1 closing · المرحلة B

## Required

From the plan, المرحلة B (فجوات API، باك أولاً ثم فرونت):

- B-1 ← F-B1: `averageRating` في `/admin/reviews/counts`. Why: كارت متوسط التقييم شرطة. How: AVG على المعتمدة.
  Location: AlAsmaPro Reviews. Integration / Validation: الفرونت يعرضه بـ formatNumber؛ unit.
- B-2 ← F-B2: `subscribedCount` في `/admin/users/stats`. Why: كارت «اشتركوا بالنشرة» شرطة. How: join مع Subscribers
  بالإيميل. Location: Users stats. Integration / Validation: unit + لقطة.

Backend Task 5 (Done 2026-12-10): averageRating (decimal, 2 decimals, mean of APPROVED reviews under the same
filters; null when none); subscribedCount (customers whose email has an active newsletter subscription).

## Implemented

The reviews page shows `averageRating` through `formatNumber`; the users page shows `subscribedCount`.

## Where

- `src/modules/admin-reviews/components/admin-reviews-page.tsx` and `admin-reviews.test.tsx`.
- `src/modules/admin-users/components/admin-users-page.tsx` and `admin-users.test.tsx`.

## Acceptance

- [x] Both cards show API values — evidence: the two tests above.
- [ ] Screenshot — not checked in this review.

## Notes

None.

## Bugs

None recorded.
