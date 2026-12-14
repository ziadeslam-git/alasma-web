# V2 · Deferred work (alasma-web)

Everything deferred from V1 that needs frontend work: 20 items paired with the AlAsmaPro V2 list and
23 frontend-only items. Built in the course format of [`../README.md`](../README.md).

## Goal

Turn each `soon` or `hidden` part of the UI live, or remove it by Ziad's decision, once the API behind it exists.
Nothing joins V1 without Ziad's decision (V1 Closing Plan §5).

## How V2 opens

- A paired item (`V2-NN`) has the same ID as the AlAsmaPro backend item (`Pair: AlAsmaPro V2-NN`). It starts only
  when the backend pair is Done, meaning its endpoint is in the synced `src/shared/lib/api/openapi.json`.
- A frontend-only item (`V2-Fnn`) starts only when an endpoint for it exists; most have no backend item yet, which is
  written as an Open Question.
- Every item then passes the readiness gate of [`../README.md`](../README.md): Open Questions = 0, dependencies Done,
  BRD/TRD decisions Accepted.
- A `soon` flag turns `live` only after both sides are delivered and the real-API e2e passed on Ziad's machine (V1
  Closing Plan §1).

## Tasks

| ID                                                       | Task                                       | Pair            | Depends on      | Status |
| -------------------------------------------------------- | ------------------------------------------ | --------------- | --------------- | ------ |
| [V2-01](V2-01-dev-totp-gate.md)                          | TOTP code for the `/dev` area              | AlAsmaPro V2-01 | AlAsmaPro V2-01 | To Do  |
| [V2-02](V2-02-register-unified-reply.md)                 | Register: one 202 reply instead of 409     | AlAsmaPro V2-02 | AlAsmaPro V2-02 | To Do  |
| [V2-04](V2-04-multipart-idempotency.md)                  | Idempotency on multipart uploads           | AlAsmaPro V2-04 | AlAsmaPro V2-04 | To Do  |
| [V2-05](V2-05-bundles-packages-rowversion.md)            | RowVersion for bundles and packages        | AlAsmaPro V2-05 | AlAsmaPro V2-05 | To Do  |
| [V2-11](V2-11-audit-log-details.md)                      | Audit log details                          | AlAsmaPro V2-11 | AlAsmaPro V2-11 | Done   |
| [V2-13](V2-13-forced-owner-password-change.md)           | Forced SuperAdmin password change          | AlAsmaPro V2-13 | AlAsmaPro V2-13 | To Do  |
| [V2-15](V2-15-sample-pdf.md)                             | Sample PDF on the book page                | AlAsmaPro V2-15 | AlAsmaPro V2-15 | To Do  |
| [V2-17](V2-17-notify-me-and-cart-reminder.md)            | «أبلغني» and abandoned-cart reminder       | AlAsmaPro V2-17 | AlAsmaPro V2-17 | To Do  |
| [V2-18](V2-18-excel-reports.md)                          | Excel reports                              | AlAsmaPro V2-18 | AlAsmaPro V2-18 | To Do  |
| [V2-19](V2-19-online-payment.md)                         | Online payment (Visa/Fawry)                | AlAsmaPro V2-19 | AlAsmaPro V2-19 | To Do  |
| [V2-21](V2-21-review-rejection-reason.md)                | Review rejection reason                    | AlAsmaPro V2-21 | AlAsmaPro V2-21 | To Do  |
| [V2-22](V2-22-outside-authors-pages.md)                  | Outside authors' pages                     | AlAsmaPro V2-22 | AlAsmaPro V2-22 | To Do  |
| [V2-23](V2-23-per-admin-permissions-custom-roles.md)     | Per-admin permissions and custom roles     | AlAsmaPro V2-23 | AlAsmaPro V2-23 | To Do  |
| [V2-24](V2-24-packages-online-payment.md)                | Online payment for packages                | AlAsmaPro V2-24 | AlAsmaPro V2-24 | To Do  |
| [V2-25](V2-25-languages-and-branches.md)                 | More languages and branches                | AlAsmaPro V2-25 | AlAsmaPro V2-25 | To Do  |
| [V2-26](V2-26-where-to-find-books.md)                    | Where to find our books (public and admin) | AlAsmaPro V2-26 | AlAsmaPro V2-26 | To Do  |
| [V2-27](V2-27-home-sections-management.md)               | Admin home sections                        | AlAsmaPro V2-27 | AlAsmaPro V2-27 | To Do  |
| [V2-28](V2-28-book-sharing.md)                           | Book sharing and short link                | AlAsmaPro V2-28 | AlAsmaPro V2-28 | To Do  |
| [V2-30](V2-30-compare-books.md)                          | Compare books                              | AlAsmaPro V2-30 | AlAsmaPro V2-30 | To Do  |
| [V2-31](V2-31-notifications-center.md)                   | Notifications centre                       | AlAsmaPro V2-31 | AlAsmaPro V2-31 | To Do  |
| [V2-F01](V2-F01-ebook-and-format-prices.md)              | E-book and format prices                   | —               | —               | To Do  |
| [V2-F02](V2-F02-book-report-error.md)                    | Report an error on the book page           | —               | —               | To Do  |
| [V2-F03](V2-F03-review-helpful-and-sort.md)              | Review «مفيد»/«إبلاغ» and review sort      | —               | —               | To Do  |
| [V2-F04](V2-F04-popular-and-top-rated-sort.md)           | Popular and top-rated sorts                | —               | —               | To Do  |
| [V2-F05](V2-F05-cover-rating-filters-and-counts.md)      | Cover and rating filters, facet counts     | —               | —               | To Do  |
| [V2-F06](V2-F06-search-authors-and-events-tabs.md)       | Search tabs for authors and events         | —               | —               | To Do  |
| [V2-F07](V2-F07-most-searched.md)                        | «الأكثر بحثاً» in admin search             | —               | —               | To Do  |
| [V2-F08](V2-F08-bestsellers-period.md)                   | Best-seller periods                        | —               | —               | To Do  |
| [V2-F09](V2-F09-authors-search.md)                       | Authors list search                        | —               | —               | To Do  |
| [V2-F10](V2-F10-events-news-book-link-registration.md)   | Events: news tab, book link, registration  | —               | —               | To Do  |
| [V2-F11](V2-F11-public-coupons-list.md)                  | Public coupons list                        | —               | —               | To Do  |
| [V2-F12](V2-F12-save-for-later.md)                       | Save for later in the cart                 | —               | —               | To Do  |
| [V2-F13](V2-F13-wishlist-bulk-actions.md)                | Wishlist clear and add available           | —               | —               | To Do  |
| [V2-F14](V2-F14-reading-goal-and-my-books.md)            | Reading goal and «كتبي»                    | —               | —               | To Do  |
| [V2-F15](V2-F15-profile-extra-fields-and-preferences.md) | Profile birth date, language, preferences  | —               | —               | To Do  |
| [V2-F16](V2-F16-account-delete.md)                       | Delete account                             | —               | —               | To Do  |
| [V2-F17](V2-F17-customer-orders-stats.md)                | Customer orders stats                      | —               | —               | To Do  |
| [V2-F18](V2-F18-admin-abandoned-carts.md)                | Admin abandoned carts                      | —               | —               | To Do  |
| [V2-F19](V2-F19-admin-bulk-selection.md)                 | Admin bulk selection                       | —               | —               | To Do  |
| [V2-F20](V2-F20-admin-books-and-stock-gaps.md)           | Admin books and stock data gaps            | —               | —               | To Do  |
| [V2-F21](V2-F21-admin-alerts-search-and-type.md)         | Admin alerts search and type filter        | —               | —               | Ready  |
| [V2-F22](V2-F22-admin-orders-inert-controls-and-bell.md) | Admin orders inert controls and bell       | —               | —               | To Do  |
| [V2-F23](V2-F23-customer-message-and-export.md)          | Customer message and export                | —               | —               | Done   |

## Backend-only items (no frontend file)

Nothing on a screen changes; the backend file in AlAsmaPro holds the work.

| Item  | Why no frontend side                                                   |
| ----- | ---------------------------------------------------------------------- |
| V2-03 | IsActive check on every request: server side                           |
| V2-06 | Cloudinary public id: stored by the API                                |
| V2-07 | DataProtection key encryption: server config                           |
| V2-08 | Virus scan of manuscripts: server side (Week F3 lists it out of scope) |
| V2-09 | Account lock per IP: server side                                       |
| V2-10 | Test guard for closed flags: backend tests                             |
| V2-12 | Jobs/Seed config check: server startup                                 |
| V2-14 | `sp_getapplock`: database locking                                      |
| V2-16 | Password-changed email: sent by the API                                |
| V2-20 | House name on the invoice: the invoice HTML comes from the API         |
| V2-29 | Backup and restore test: operations, no screen                         |

## Not in V2

- `quick-view` is `hidden` and marked "not planned" in `features.ts`: no task.
- Already V1 closing work: star breakdown ([T010](../v1/closing/T010-review-star-breakdown.md)), offers countdown
  ([T011](../v1/closing/T011-offers-countdown.md)), add bundle to cart
  ([T002](../v1/closing/T002-bundle-add-to-cart-live.md)), editor pick and team picks
  ([T013](../v1/closing/T013-book-of-the-month.md)), home banners
  ([T019](../v1/closing/T019-quote-and-banners-placement.md)), dashboard numbers
  ([T012](../v1/closing/T012-dashboard-extra-numbers.md)), shipping screen and newsletter campaigns
  ([T038](../v1/closing/T038-admin-screens-waiting-on-backend.md)).

## Sources

Notion: "Version 2" (backend master list), Frontend Roadmap, Overview & Decisions, Open Questions, Design Coverage
Audit, Week F3, V1 Closing Plan. Code facts are from commit c225f6b.
