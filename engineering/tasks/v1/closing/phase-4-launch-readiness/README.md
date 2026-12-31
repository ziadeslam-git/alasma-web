# Phase 4 · جاهزية الإطلاق (Launch readiness)

Status: In Progress · 4/6 Done (1 Cancelled)

## Goal

Notion plan section 4 «المرحلة C: جاهزية الإطلاق»: the real-server smoke (C-1, task 36), MSW clean-up (C-2), the
domain (C-4) and the dropped Vercel plan (C-5), plus what must be true before V1 is called closed: a green CI on
`main` and no open bug left without an owner. The backend side of this phase (C-3 jobs, real email, stdout logging
off, rate limit behind the proxy; BE-7 / B-24 deploy; the full Integration run) is AlAsmaPro T006 and T007.

## How this phase ran

- Plan state (section 0, checked 2026-12-07): the frontend runs on Vercel and the API on MonsterASP; the domain is
  not bought. The cookie refresh works same-origin through the `/api/v1/*` rewrite; CORS accepts the site origin, so
  Week F3 task 39 is mostly done and what is left is the domain and what follows it. MSW: `src/mocks/handlers.ts`
  holds 4 global handlers only. 13 real-API specs (`real-*.spec.ts`) exist and only Ziad runs them.
- Order (section 7): C-3 and C-4 (backend and Ziad) → C-1 smoke → C-2 → launch.
- Decision (Ziad, 2026-12-09): no Vercel upgrade; Vercel stays a trial host until the move to the house's servers
  (C-5 cancelled, T023).
- BE-7 checklist (2026-12-13): the backend `docs/deployment.md` sections 20 (upgrade a running server: backup,
  `__EFMigrationsHistory`, the script, upload, `--seed`, a publisher request trial) and 21 (client address behind the
  proxy). `--seed` restores any default permission removed from the Admin role; review the role after it.
- CI (2026-12-14): `.github/workflows/ci.yml` runs `verify` then `e2e` on pushes to `main` and on pull requests.
  Since a693eae the `e2e` job is red (T042, T013 Bugs). Test files and workflows are not edited on the docs branch; a
  separate CI fix PR owns the fix.

## Tasks

| ID                                            | Task                                                         | Depends on | Status      |
| --------------------------------------------- | ------------------------------------------------------------ | ---------- | ----------- |
| [T009](T009-domain-and-site-url.md)           | الدومين: Vercel domain وSITE_URL وCORS وsitemap/robots (C-4) | —          | Blocked     |
| [T022](T022-real-server-smoke.md)             | Smoke على السيرفر الحقيقي (C-1 · مهمة 36)                    | T009       | Done        |
| [T017](T017-msw-cleanup.md)                   | تنضيف MSW (C-2)                                              | —          | Done        |
| [T023](T023-vercel-plan.md)                   | خطة Vercel (C-5)                                             | —          | Cancelled   |
| [T037](T037-receipt-downloads-wrong-image.md) | الإيصال اللي كان بينزل صورة شخص                              | —          | Done        |
| [T042](T042-ci-green-on-main.md)              | CI أخضر على main                                             | T013       | Done        |
| [T085](T085-monsterasp-deploy.md)             | رفع الفرونت على MonsterASP                                   | —          | In Progress |

## Phase acceptance

- [ ] C-4: the domain bought, added in Vercel, `SITE_URL` set, backend CORS, sitemap and robots — T009 Blocked
      (Ziad; AlAsmaPro T006)
- [x] C-1: pass / fail per screen on the real server, and the full cycle (add a book, order, receipt, accept,
      ship) — T022 Done (2026-12-14), and Week F2 tasks 7, 8 and 9
- [x] C-2: no MSW handler without a real endpoint — evidence: T017
- [x] C-5: dropped by Ziad's decision — T023 Cancelled
- [x] CI green on `main` (`verify` and `e2e`) — T042 Done
- [x] No open bug without an owner: T037 (receipt) closed 2026-12-14
- [ ] Backend launch items done: C-3, BE-7 deploy, full Integration run — AlAsmaPro T006 and T007
