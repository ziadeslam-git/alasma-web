# V1 closing · alasma-web

Status: In Progress · 24/42 Done (1 Cancelled)

V1 is not closed. This folder holds every frontend task of the shared Notion plan "V1 Closing Plan – Frontend +
Backend" (created 2026-12-09, last read 2026-12-14), split into four phases the same way as the AlAsmaPro closing
folder. Re-checked against the code at a693eae (merged into this branch as 05e5e1d) on 2026-12-14.

## Phases

| Phase                                                                            | Plan source                                                             | Tasks | Done | Status      |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----- | ---- | ----------- |
| [Phase 1 · Immediate fixes](phase-1-immediate-fixes/README.md)                   | Section 2, المرحلة A (F-A1 to F-A7), frontend only                      | 7     | 2    | In Progress |
| [Phase 2 · API gaps](phase-2-api-gaps/README.md)                                 | Section 3, المرحلة B, backend Tasks 1 to 5, B-04a/b, B-06, FE-5 to FE-9 | 14    | 9    | In Progress |
| [Phase 3 · Team and publisher staff](phase-3-team-and-publisher-staff/README.md) | 2026-12-11 plan (FE-1 to FE-6), Ziad's admin notes 12-13 and 12-14      | 15    | 12   | In Progress |
| [Phase 4 · Launch readiness](phase-4-launch-readiness/README.md)                 | Section 4, المرحلة C (C-1, C-2, C-4, C-5), CI, open bugs                | 6     | 1    | In Progress |

Order (plan section 7): «A (فرونت، بالتوازي مع B في الباك) ← B (كل زوج باك ثم فرونت) ← C-3 وC-4 (باك وZiad) ← C-1 Smoke ←
C-2 ← إطلاق». Phase 3 follows its own order from the 2026-12-11 plan; its Notion entries are dated 2026-12-11 to
2026-12-14.

## V1 exit criteria

From the plan's sync rules (section 1), launch phase (section 4) and order (section 7):

1. Every task in the four phases is Done or Cancelled, or moved to [V2](../../v2/README.md) by Ziad's decision.
2. Every `soon` flag that this plan turned `live` passed Ziad's real-API e2e run.
3. The real-server smoke (C-1) reports pass for every screen and the full order cycle.
4. The site runs on its own domain with `SITE_URL`, CORS, sitemap and robots checked (C-4).
5. CI is green on `main`: `verify` and `e2e`.
6. The backend launch items are done (AlAsmaPro C-3, BE-7 deploy, one full Integration run).
7. No bug in a `## Bugs` section is Open without an owner.

## What still blocks V1

| Blocker                                                                                          | Task                                                                                                          | Owner                    |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------ |
| CI `e2e` red on main: the home frame spec expects the book of the month and editor's pick locked | [T013](phase-2-api-gaps/T013-book-of-the-month.md), [T042](phase-4-launch-readiness/T042-ci-green-on-main.md) | CI fix PR (Ziad reviews) |
| Domain not bought                                                                                | [T009](phase-4-launch-readiness/T009-domain-and-site-url.md)                                                  | Ziad                     |
| Real-server smoke not run                                                                        | [T022](phase-4-launch-readiness/T022-real-server-smoke.md)                                                    | Ziad, after T009         |
| Receipt download returned a person's photo, cause not confirmed                                  | [T037](phase-4-launch-readiness/T037-receipt-downloads-wrong-image.md)                                        | Ziad's reproduction      |
| Public bundle has no id                                                                          | [T002](phase-1-immediate-fixes/T002-bundle-add-to-cart-live.md)                                               | Ziad / backend           |
| Banners have no approved place                                                                   | [T019](phase-2-api-gaps/T019-quote-and-banners-placement.md)                                                  | Ziad                     |
| Admin screens with no API (shipping, abandoned carts, home sections, where to find, campaigns)   | [T038](phase-3-team-and-publisher-staff/T038-admin-screens-waiting-on-backend.md)                             | AlAsmaPro T023, Ziad     |
| Email logo file missing                                                                          | [T041](phase-2-api-gaps/T041-email-logo-asset.md)                                                             | Ziad (asset)             |
| Ready frontend work not started: T001, T004, T005, T008, T015, T016, T018                        | phase READMEs                                                                                                 | frontend                 |
| Notion F2/F3 sync question                                                                       | [T020](phase-1-immediate-fixes/T020-notion-f2-f3-sync.md)                                                     | Ziad                     |
| Backend: deploy (BE-7), C-3, full Integration run, CI on master                                  | AlAsmaPro T006, T007                                                                                          | backend, Ziad            |

## Cross-repo pairs (AlAsmaPro closing tasks)

- AlAsmaPro T001 (discount end date, Done) → T011 Done; T002 (dashboard month figures, Done) → T012 Done; T003
  (highlights, Done) → T013; T004 (order email design, Done) → T041 (logo file).
- AlAsmaPro T005 (remove `openAlerts`) waits on this repo: `admin-dashboard/components/action-cards.tsx` still reads
  `openAlerts` at a693eae.
- AlAsmaPro T006 (hosting and deploy) unblocks T009 and T022; T007 (full Integration run) is a phase-4 exit item.
- AlAsmaPro T009 (audit details and staff options) backs T014 and T015; T012 (review counts) backs T007.
- AlAsmaPro T015 (`firstName` and `lastName` in `/me`) is wired in `account/components/profile-form.tsx`; the
  `profile-extra-fields` flag now gates only birth date and language and its reason in `features.ts` is out of date.
- AlAsmaPro T016 and T019 (per-admin permissions, book requests) back T018; T017 (publisher staff role) backs T024
  and T025; T019 and T020 back T026 and T027.
- AlAsmaPro T022 (bestseller and oldest sort) backs T028; T023 (admin screens needing endpoints) blocks T038.
- T002 needs a public bundle id that no backend task covers yet.

## Files

- Phase folders are fixed: `phase-1-immediate-fixes/`, `phase-2-api-gaps/`, `phase-3-team-and-publisher-staff/`,
  `phase-4-launch-readiness/`. Task IDs keep their repo-wide `TXXX` number when they move between phases.
- A new open V1 item gets the next `TXXX` (see [`tasks/README.md`](../../README.md#files)) and goes into the phase
  whose plan section it comes from; its row goes into that phase README and the counts here.
