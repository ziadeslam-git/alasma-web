# Tasks

One task = one problem = one file. Tasks are grouped by version, then by week. This file is the global index and
the algorithm every session follows; the rules behind it are
[`task-workflow.md`](../claude-skills/rules/task-workflow.md),
[`no-assumptions.md`](../claude-skills/rules/no-assumptions.md) and
[`bugs-trace-to-tasks.md`](../claude-skills/rules/bugs-trace-to-tasks.md).

## Now

The task whose turn it is ([reading route](../claude-skills/rules/reading-route.md), step 2). Take the first row,
In Progress or Ready, whose Waits on is empty. Blocked and To Do rows are not started; each says what it waits
on. Update this table whenever a task changes status (re-checked at a693eae, 2026-12-14).

| Order | Task                                                                                                                            | Phase                        | Status      | Waits on                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- | -------------------------------------------- |
| 1     | [T013 كتاب الشهر واختيار المحرر](v1/closing/phase-2-api-gaps/T013-book-of-the-month.md)                                         | 2 · API gaps                 | In Progress | Team picks API; the e2e fix in the CI fix PR |
| 2     | [T001 فورم العروض و BookOptionPicker](v1/closing/phase-1-immediate-fixes/T001-offers-form-book-picker.md)                       | 1 · Immediate fixes          | Ready       | —                                            |
| 3     | [T004 تعديل الحجز وحذف المشتركين](v1/closing/phase-1-immediate-fixes/T004-reservation-edit-and-subscriber-bulk-delete.md)       | 1 · Immediate fixes          | Ready       | —                                            |
| 4     | [T005 تأكيد books[] وitemsCount وsuggestions](v1/closing/phase-1-immediate-fixes/T005-confirm-schema-fields-wiring.md)          | 1 · Immediate fixes          | Ready       | —                                            |
| 5     | [T015 فلتر المستخدم في سجل التدقيق](v1/closing/phase-2-api-gaps/T015-audit-user-filter.md)                                      | 2 · API gaps                 | Ready       | —                                            |
| 6     | [T016 كروت الطلبات](v1/closing/phase-2-api-gaps/T016-orders-counts.md)                                                          | 2 · API gaps                 | Ready       | —                                            |
| 7     | [T008 روابط سوشيال المؤلف](v1/closing/phase-3-team-and-publisher-staff/T008-author-social-links-in-store.md)                    | 3 · Team and publisher staff | Ready       | —                                            |
| 8     | [T018 صفحة أدمن واحد ومراجعة الطلبات](v1/closing/phase-3-team-and-publisher-staff/T018-admin-permissions-and-request-review.md) | 3 · Team and publisher staff | Ready       | —                                            |
| —     | [T041 لوجو الإيميل](v1/closing/phase-2-api-gaps/T041-email-logo-asset.md)                                                       | 2 · API gaps                 | To Do       | The owner picks the PNG                      |
| —     | [T020 تحديث صفحات Notion](v1/closing/phase-1-immediate-fixes/T020-notion-f2-f3-sync.md)                                         | 1 · Immediate fixes          | To Do       | The owner (Notion is outside the repo)       |
| —     | [T022 Smoke على السيرفر الحقيقي](v1/closing/phase-4-launch-readiness/T022-real-server-smoke.md)                                 | 4 · Launch readiness         | To Do       | T009                                         |
| —     | [T002 bundle-add-to-cart live](v1/closing/phase-1-immediate-fixes/T002-bundle-add-to-cart-live.md)                              | 1 · Immediate fixes          | Blocked     | A public bundle id in the backend contract   |
| —     | [T019 اقتباس اليوم والبانرات](v1/closing/phase-2-api-gaps/T019-quote-and-banners-placement.md)                                  | 2 · API gaps                 | Blocked     | The owner approves a place for the banners   |
| —     | [T038 شاشات أدمن مستنية باك](v1/closing/phase-3-team-and-publisher-staff/T038-admin-screens-waiting-on-backend.md)              | 3 · Team and publisher staff | Blocked     | AlAsmaPro T023                               |
| —     | [T009 الدومين](v1/closing/phase-4-launch-readiness/T009-domain-and-site-url.md)                                                 | 4 · Launch readiness         | Blocked     | The domain is not bought yet                 |
| —     | [T037 الإيصال اللي بينزل صورة شخص](v1/closing/phase-4-launch-readiness/T037-receipt-downloads-wrong-image.md)                   | 4 · Launch readiness         | Blocked     | A test by the owner                          |
| —     | [T042 CI أخضر على main](v1/closing/phase-4-launch-readiness/T042-ci-green-on-main.md)                                           | 4 · Launch readiness         | Blocked     | T013 and the CI fix PR                       |

Week F3 still has F3-36 (real-API smoke and MSW clean-up) and F3-39 (deploy) open; both are the owner's runs.

## Index

| Folder                                                                         | Title                                                               | Tasks      | Status      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ---------- | ----------- |
| [v1/week-f1-foundation-storefront](v1/week-f1-foundation-storefront/README.md) | Week F1 · Foundation and public storefront (الأساس والموقع العام)   | 83         | Done        |
| [v1/week-f2-customer-flows](v1/week-f2-customer-flows/README.md)               | Week F2 · Customer flows (السلة والطلب والحساب)                     | 29         | Done        |
| [v1/week-f3-admin-launch](v1/week-f3-admin-launch/README.md)                   | Week F3 · Admin and launch readiness (لوحة الإدارة وجاهزية الإطلاق) | 52         | In Progress |
| [v1/closing](v1/closing/README.md)                                             | V1 closing: four phases of what is still open before V1 is closed   | 42         | In Progress |
| [v2](v2/README.md)                                                             | Version 2: everything deferred from V1                              | see folder | To Do       |

- Week F1 (closed 2026-11-20): 80 Done; carried over: F1-63 cart (→ Week F2), F1-68 catalog revalidate policy
  (→ Week F3), F1-77 orders filter and add-address (Ready, not started in that week).
- Week F2 (closed 2026-11-22): 26 Done; F2-7 checkout, F2-8 idempotency and F2-9 success page are built and wait
  for a check against the real API.
- Week F3: 50 Done; F3-36 smoke run and MSW clean-up (code ready, real-API run by the owner) and F3-39 deploy (repo
  part done, the rest by the owner) are open.
- V1 closing (re-checked at a693eae, 2026-12-14): 24 of 42 Done, 1 Cancelled, in four phases:
  [Phase 1 · Immediate fixes](v1/closing/phase-1-immediate-fixes/README.md) 2/7,
  [Phase 2 · API gaps](v1/closing/phase-2-api-gaps/README.md) 9/14,
  [Phase 3 · Team and publisher staff](v1/closing/phase-3-team-and-publisher-staff/README.md) 12/15,
  [Phase 4 · Launch readiness](v1/closing/phase-4-launch-readiness/README.md) 1/6. V1 is not closed: the blockers
  are listed in [`v1/closing/README.md`](v1/closing/README.md#what-still-blocks-v1).

## Status flow

```text
To Do ──▶ Ready ──▶ In Progress ──▶ Done
  │         │            │
  └─────────┴────────────┴──▶ Blocked (Blockers says what unblocks it)      Cancelled (reason in ## Notes)
```

| Status      | Meaning                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------- |
| To Do       | Planned with `/plan-task`, not yet through the readiness gate                               |
| Ready       | Passed the readiness gate                                                                   |
| In Progress | Being built with `/implement-task`; one task at a time in this repo                         |
| Done        | Every acceptance criterion has evidence; the file is converted and indexes and docs updated |
| Blocked     | An open question or a dependency that is not Done                                           |
| Cancelled   | Dropped; the reason is in `## Notes`                                                        |

### Readiness gate (To Do → Ready)

All three must hold:

1. `## Open Questions` has zero unanswered questions.
2. Every task in `Depends on` is Done. A backend dependency (`AlAsmaPro TXXX`) counts as Done only when its
   endpoint is in the synced `src/shared/lib/api/openapi.json`.
3. Every [BRD](../BRD.md#decisions) / [TRD](../TRD.md#decisions) decision the task relies on is Accepted.

The frontend is built only on backend that is delivered and tested; until then the feature stays `soon` through
`FeatureGate`.

## The loop

```text
request ──▶ /plan-task ──▶ TXXX (To Do, questions listed)
                │
   owner answers questions, deps land
                ▼
           /groom-task TXXX ──▶ checked against code, contract, frames, BRD, TRD, earlier tasks ──▶ Ready
                ▼
         /implement-task TXXX ──▶ bottom-up: contract → module api → components (frame port) → page → tests
                │                  gates green ──▶ file converted to the implemented format ──▶ Done
                ▼
   error at any point ──▶ /debug-task ──▶ root cause, fix, test, one line in the task's ## Bugs
```

| Step      | Skill                                                                | Output                                                                                            |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Plan      | [`/plan-task`](../claude-skills/skills/plan-task/SKILL.md)           | One task file, no code; asks instead of assuming                                                  |
| Groom     | [`/groom-task`](../claude-skills/skills/groom-task/SKILL.md)         | Stale task checked and rewritten; needed when it was planned days ago or other tasks landed since |
| Implement | [`/implement-task`](../claude-skills/skills/implement-task/SKILL.md) | Code + tests, gates run, task file converted, indexes and docs updated                            |
| Debug     | [`/debug-task`](../claude-skills/skills/debug-task/SKILL.md)         | Fix + a test that fails before and passes after + `## Bugs` line                                  |
| New skill | [`/create-skill`](../claude-skills/skills/create-skill/SKILL.md)     | A skill in `engineering/claude-skills/skills/` and its stub in `.claude/skills/`                  |

Human in the loop: the owner answers every open question and commits; agents never write to Git.

## Bugs

- There is no bugs folder. Every bug is one line in the `## Bugs` section of the task it belongs to; every task file
  has the section, reading `None recorded.` until the first bug.
- Line: ``- YYYY-MM-DD · <symptom> → cause: <cause> → fix: <fix> (`path`) · status: Fixed`` (or `Open`).
- A bug whose cause is in the API stays `Open` here and becomes a backend request.

## Files

- Week tasks keep their Notion IDs with the week prefix (`F1-63`, `F2-12b`, `F3-10`); never renumbered.
- A new task gets the next repo-wide number: the highest `TXXX` under `engineering/tasks/` + 1.
- File name `<ID>-<short-english-slug>.md`, slug 2 to 5 lowercase English words joined by `-`.
- Where a task goes: finished week work in `v1/<week>/`, open V1 work in the phase folder of
  [`v1/closing/`](v1/closing/README.md) that matches its plan section,
  deferred work in [`v2/`](v2/README.md).
- Planned format (template [`task.template.md`](../claude-skills/skills/plan-task/templates/task.template.md)): `# TXXX · title`,
  `Status: … Depends on: …`, then `## What`, `## Why`, `## How`, `## Acceptance Criteria`, `## Blockers`,
  `## Open Questions`, `## Bugs`.
- Implemented format (template [`implemented-task.template.md`](../claude-skills/skills/implement-task/templates/implemented-task.template.md)): `# <ID> · title`,
  `Status: Done Depends on: …`, then `## Required`, `## Implemented`, `## Where`, `## Acceptance`, `## Notes`,
  `## Bugs`.
- Every status change updates the task's row in its folder README and the counts here in the same change.
