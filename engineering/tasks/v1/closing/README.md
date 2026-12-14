# V1 closing - alasma-web

Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14. That page is the record of what was delivered (FE-4, FE-6 of the 12-11 plan; FE-5 to FE-8 of the
12-13 delivery; F-B6). This folder holds only what is still open. The real-server smoke (C-1) is F3-36 and the
deploy is F3-39 in [week F3](../week-f3-admin-launch/README.md).

## Tasks

| ID                                                          | Task                                                                                     | Pair                           | Status  |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------ | ------- |
| [T001](T001-offers-form-book-picker.md)                     | Offers form picks books with BookOptionPicker                                            | none                           | To Do   |
| [T002](T002-bundle-add-to-cart-live.md)                     | Turn bundle add-to-cart live                                                             | backend (new task needed)      | Blocked |
| [T003](T003-home-and-event-flags.md)                        | Review the home and event flags                                                          | none                           | To Do   |
| [T004](T004-reservation-edit-and-subscriber-bulk-delete.md) | Reservation edit shows the current period; bulk subscriber delete on mobile              | none                           | To Do   |
| [T005](T005-confirm-schema-fields-wiring.md)                | Confirm books[], itemsCount and suggestions against the schema                           | none                           | Ready   |
| [T006](T006-house-edition-badge.md)                         | "إصدار الدار" badge on the house's own books                                             | none                           | Blocked |
| [T007](T007-average-rating-and-subscriber-cards.md)         | Show average rating and subscriber count cards                                           | backend B-1, B-2 (delivered)   | To Do   |
| [T008](T008-author-social-links-in-store.md)                | Show author social links on the store author page                                        | none                           | To Do   |
| [T009](T009-domain-and-site-url.md)                         | Domain: Vercel domain, SITE_URL, CORS, sitemap and robots                                | AlAsmaPro T006                 | Blocked |
| [T010](T010-review-star-breakdown.md)                       | Reader reviews star breakdown                                                            | backend (delivered)            | To Do   |
| [T011](T011-offers-countdown.md)                            | Offers countdown                                                                         | AlAsmaPro T001                 | Blocked |
| [T012](T012-dashboard-extra-numbers.md)                     | Dashboard numbers (sold books, new customers, payment methods, monthly goal, last month) | AlAsmaPro T002                 | Blocked |
| [T013](T013-book-of-the-month.md)                           | Book of the month and editor's pick on the home page                                     | AlAsmaPro T003                 | Blocked |
| [T014](T014-audit-details-modal.md)                         | Audit log details modal                                                                  | backend B-3 (delivered)        | To Do   |
| [T015](T015-audit-user-filter.md)                           | Audit log user filter                                                                    | backend (delivered)            | To Do   |
| [T016](T016-orders-counts.md)                               | Orders cards from /admin/orders/counts                                                   | backend B-5                    | To Do   |
| [T017](T017-msw-cleanup.md)                                 | Remove MSW handlers with no real endpoint                                                | none                           | To Do   |
| [T018](T018-admin-permissions-and-request-review.md)        | Per-admin permissions page and staff request review page                                 | backend BE-1, BE-4 (delivered) | To Do   |
| [T019](T019-quote-and-banners-placement.md)                 | Place quote of the day and banners on the home page                                      | none                           | Blocked |

## Found while importing (check before planning)

Several items may already be done in code although Notion does not say so: T001 (picker used elsewhere), T004 (bulk
delete exists), T006 (`isOwn` already read), T007 (fields already used), T008, T014 (detail call exists), T018 (pages
exist). `/groom-task` each one first; close it with `/close-task` if the code already meets it.

## Needs a decision

- F-A7 "update Week F2 and F3 in Notion": still wanted, or replaced by this folder? (owner)
- The receipt that downloaded a person's photo: [BUG-001](../../../bugs/BUG-001-receipt-downloads-wrong-image.md).
