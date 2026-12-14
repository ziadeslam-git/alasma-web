# V2-24 · دفع إلكتروني للباقات (FR-PKG-08)

Status: To Do Depends on: AlAsmaPro V2-24
Pair: AlAsmaPro V2-24

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): دفع إلكتروني للباقات (FR-PKG-08). Frontend side: paying for a
publishing package online from `/publish`.

## Why

Deferred with the other online payment work (V1 Closing Plan §5: «الدفع الإلكتروني (Visa/Fawry) والباقات أونلاين»).

## How

Not planned yet.

From code (c225f6b):

- `/publish` = `src/modules/publishing/components/publish-view.tsx` (packages from `GET /packages`, `package-card.tsx`,
  `package-cta.tsx`) and `request-form.tsx` (manuscript request, `POST /package-requests` multipart through
  `publishing-api.ts`). There is no payment step.
- Frame `design/Packages.dc.html`.

## Acceptance Criteria

- [ ] The package payment follows AlAsmaPro V2-24 and computes no amount in the UI.

## Blockers

- AlAsmaPro V2-24 not built.

## Open Questions

- Q1: Is a package paid before or after the owner accepts the manuscript request? -> Answer: unanswered (Ziad)
- Q2: Does it reuse the provider of V2-19? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
