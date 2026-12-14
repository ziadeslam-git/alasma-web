# T021 · صفحة تأكيد تغيير الإيميل (F-B6 · FE-8)

Status: Done Depends on: — Track: V1 closing · المرحلة B / FE-8 (2026-12-13)

## Required

From the plan, المرحلة B, row B-6 ← F-B6: صفحة تأكيد تغيير الإيميل. Why: `email-change` soon لأن صفحة اللينك مش
مبنية. How: الفرونت يبني `/confirm-email-change` على `POST /auth/confirm-email-change`. Location: (auth) route.
Validation: e2e + قلب الفلاج.
Delivery (2026-12-13): FE-8: صفحة /confirm-email-change، وقسم تغيير البريد بقى ظاهر.

## Implemented

The link page posts the link values once, cleans the URL and turns `email-change` live.

## Where

- `src/app/(auth)/confirm-email-change/`.
- `src/modules/auth-screens/components/confirm-email-change-page.tsx`.
- `src/shared/config/features.ts` — `email-change: live`.
- `confirm-email-change-page.test.tsx` — "sends the link values once under StrictMode and cleans the URL", "shows
  one neutral message for a rejected link", "does not call the API when the link has no address", "retries after a
  network failure".

## Acceptance

- [x] Page built and flag live — evidence: the files above.
- [ ] e2e on the real API — not run (Ziad's real-API run).

## Notes

None.

## Bugs

None recorded.
