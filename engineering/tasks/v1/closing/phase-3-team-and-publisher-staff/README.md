# Phase 3 · فريق العمل وموظفو دور النشر (Team and publisher staff)

Status: In Progress · 12/15 Done

## Goal

Notion plan «📋 خطة التنفيذ الكاملة: فريق العمل وموظفو دور النشر والنشر (2026-12-11)», which cancels the order of
the earlier 2026-12-11 table, plus the admin work that came out of Ziad's review rounds on 2026-12-13 and 2026-12-14
(«ملاحظات Ziad على الأدمن» tasks 1 to 4, the author form, the upload trial, export and print, covers). Frontend tasks
FE-1 to FE-6 here; the backend BE-1 to BE-6 are AlAsmaPro T016 to T021.

## How this phase ran

- Approved decisions (2026-12-11): (1) permissions per admin, not only per role; (2) a publisher staff account is
  linked to one or more publishers, and only SuperAdmin creates and links it; (3) every add or edit by that staff
  (new book, details, price, discount, stock, status) is a «بانتظار المراجعة» request that applies only after
  SuperAdmin approves; SuperAdmin gets an alert, can edit before approving, or rejects with a reason; (4) an activity
  table per staff member.
- Work rules (Ziad): one task after another in order; every backend task ends with a report, a git block and SQL
  when it has a migration; anything that needs a decision goes back to Ziad; clean code on the current architecture:
  no new function or service that repeats an existing one, and each task names what it reuses. The final word on
  anything an outside publisher's staff does is SuperAdmin's.
- Order: «FE-1 (بالتوازي) → BE-1 → FE-2 → BE-2 → BE-3 → FE-3 → BE-4 → BE-5 → FE-4 وFE-5 وFE-6 → BE-6 → BE-7».
- Backend state (2026-12-13): BE-1 to BE-7 done and pushed; the server ran AddBookChangeRequests (13 migrations);
  still open there: deploy the new build with `--seed`, and one full Integration run (AlAsmaPro T006, T007).
- Ziad's admin notes (2026-12-13): tasks 1 to 3 done (T029 to T031), task 4 = staff board, staff activity and the
  pending counter (T026, T027, T018). «⏸ محتاج باك»: shipping screen, abandoned carts, home sections, where to find
  the books, newsletter campaigns (T038). «⏸ قرار Ziad»: hide the faded home sections (now handled in T013).
- Mistakes recorded (Notion «⚠️ غلطات حصلت»): a git block with whole folders took unfinished work into 8f977a3 and
  broke the builds until 6773612 (T034 Bugs); V1 was called finished while export and print were not working (T035
  Bugs).
- Gates reported in Notion: author form and staff board (2026-12-13): vitest 2391, admin Playwright 594 passed and
  15 skipped; upload trial: 2390 unit and 1037 browser passed, 15 store browser tests failing (fixed in T034).

## Tasks

| ID                                                   | Task                                              | Depends on | Status  |
| ---------------------------------------------------- | ------------------------------------------------- | ---------- | ------- |
| [T024](T024-team-page-admins-tab.md)                 | صفحة «فريق العمل» · تبويب الأدمن (FE-1)           | —          | Done    |
| [T018](T018-admin-permissions-and-request-review.md) | صفحة أدمن واحد وصفحة مراجعة الطلبات (FE-2 · FE-5) | —          | Ready   |
| [T025](T025-publisher-staff-tab.md)                  | تبويب موظفي دور النشر (FE-3)                      | —          | Done    |
| [T026](T026-publisher-staff-board.md)                | لوحة موظف دار النشر المحدودة (FE-4 · تاسك 4)      | —          | Done    |
| [T027](T027-staff-activity.md)                       | جدول نشاط الموظف (FE-6)                           | —          | Done    |
| [T029](T029-admin-notes-task-1.md)                   | ملاحظات Ziad على الأدمن · تاسك 1                  | —          | Done    |
| [T030](T030-email-link-pages.md)                     | لينكات الإيميل: الطلب وإلغاء الاشتراك · تاسك 2    | —          | Done    |
| [T031](T031-permissions-table-alignment.md)          | محاذاة جدول الصلاحيات · تاسك 3                    | —          | Done    |
| [T032](T032-author-form.md)                          | فورم المؤلف                                       | —          | Done    |
| [T008](T008-author-social-links-in-store.md)         | روابط سوشيال المؤلف في صفحة المؤلف في المتجر      | —          | Ready   |
| [T033](T033-upload-timeout-and-progress.md)          | تجربة رفع الصور: المهلة والتحميل                  | —          | Done    |
| [T034](T034-after-upload-work.md)                    | شغل الفرونت بعد تجربة الرفع                       | —          | Done    |
| [T035](T035-export-and-print.md)                     | التصدير والطباعة                                  | —          | Done    |
| [T036](T036-covers-and-top-books-row.md)             | الأغلفة وجدول الأكثر مبيعاً                       | —          | Done    |
| [T038](T038-admin-screens-waiting-on-backend.md)     | شاشات أدمن مستنية باك                             | —          | Blocked |

## Phase acceptance

- [x] FE-1: team page, admins tab (list, add, disable, remove admin) — evidence: T024
- [ ] FE-2: one admin's permissions with role / override switches and history — built (T018); still open in T018:
      edit before approve and the pending counter in the sidebar and dashboard
- [x] FE-3: publisher staff tab (add, choose publishers, disable) — evidence: T025
- [x] FE-4: limited staff board, saves sent for review, «طلباتي» — evidence: T026
- [ ] FE-5: request review page with edit-then-approve and the counter badge — T018 Ready
- [x] FE-6: staff activity table — evidence: T027 (no unit test for the drawer)
- [x] Admin notes tasks 1 to 3 — evidence: T029, T030, T031
- [ ] Author social links shown in the store author page — T008 Ready
- [ ] Screens that need a backend contract planned or moved to V2 — T038 Blocked (AlAsmaPro T023)
- [ ] Real backend run of the staff flow — not run («الباك الحقيقي لسه متجربش»)
