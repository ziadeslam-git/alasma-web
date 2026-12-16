# V2 · Deferred work (alasma-web)

Everything deferred from V1 that needs frontend work: 21 items paired with the AlAsmaPro V2 list and 35 frontend-only
items (V2-F24 to V2-F34 added on 2026-12-14 from the main spec). Built in the course format of
[`../README.md`](../README.md).

The store ↔ AlAsma.Admin link is backend-to-backend (AlAsmaPro V2-32 … V2-34); the only screen work is V2-F35, and only
if D9 says yes.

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

| ID                                                       | Task                                           | Pair                   | Depends on             | Status  | Screens |
| -------------------------------------------------------- | ---------------------------------------------- | ---------------------- | ---------------------- | ------- | ------- |
| [V2-01](V2-01-dev-totp-gate.md)                          | TOTP code for the `/dev` area                  | AlAsmaPro V2-01        | AlAsmaPro V2-01        | To Do   | 2       |
| [V2-02](V2-02-register-unified-reply.md)                 | Register: one 202 reply instead of 409         | AlAsmaPro V2-02        | AlAsmaPro V2-02        | To Do   | 1       |
| [V2-04](V2-04-multipart-idempotency.md)                  | Idempotency on multipart uploads               | AlAsmaPro V2-04        | AlAsmaPro V2-04        | To Do   | 3       |
| [V2-05](V2-05-bundles-packages-rowversion.md)            | RowVersion for bundles and packages            | AlAsmaPro V2-05        | AlAsmaPro V2-05        | To Do   | 3       |
| [V2-11](V2-11-audit-log-details.md)                      | Audit log details                              | AlAsmaPro V2-11        | AlAsmaPro V2-11        | Done    | 2       |
| [V2-13](V2-13-forced-owner-password-change.md)           | Forced SuperAdmin password change              | AlAsmaPro V2-13        | AlAsmaPro V2-13        | To Do   | 2       |
| [V2-15](V2-15-sample-pdf.md)                             | Sample PDF on the book page                    | AlAsmaPro V2-15        | AlAsmaPro V2-15        | To Do   | 2       |
| [V2-17](V2-17-notify-me-and-cart-reminder.md)            | «أبلغني» and abandoned-cart reminder           | AlAsmaPro V2-17        | AlAsmaPro V2-17        | To Do   | 4       |
| [V2-18](V2-18-excel-reports.md)                          | Excel reports                                  | AlAsmaPro V2-18        | AlAsmaPro V2-18        | To Do   | 3       |
| [V2-19](V2-19-online-payment.md)                         | Online payment (Visa/Fawry)                    | AlAsmaPro V2-19        | AlAsmaPro V2-19        | Parked  | 4       |
| [V2-21](V2-21-review-rejection-reason.md)                | Review rejection reason                        | AlAsmaPro V2-21        | AlAsmaPro V2-21        | To Do   | 2       |
| [V2-22](V2-22-outside-authors-pages.md)                  | Outside authors' pages                         | AlAsmaPro V2-22        | AlAsmaPro V2-22        | To Do   | 3       |
| [V2-23](V2-23-per-admin-permissions-custom-roles.md)     | Per-admin permissions and custom roles         | AlAsmaPro V2-23        | AlAsmaPro V2-23        | To Do   | 3       |
| [V2-24](V2-24-packages-online-payment.md)                | Online payment for packages                    | AlAsmaPro V2-24        | AlAsmaPro V2-24        | To Do   | 2       |
| [V2-25](V2-25-languages-and-branches.md)                 | More languages and branches                    | AlAsmaPro V2-25        | AlAsmaPro V2-25        | To Do   | 3       |
| [V2-26](V2-26-where-to-find-books.md)                    | Where to find our books (public and admin)     | AlAsmaPro V2-26        | AlAsmaPro V2-26        | To Do   | 2       |
| [V2-27](V2-27-home-sections-management.md)               | Admin home sections                            | AlAsmaPro V2-27        | AlAsmaPro V2-27        | To Do   | 2       |
| [V2-28](V2-28-book-sharing.md)                           | Book sharing and short link                    | AlAsmaPro V2-28        | AlAsmaPro V2-28        | To Do   | 1       |
| [V2-30](V2-30-compare-books.md)                          | Compare books                                  | AlAsmaPro V2-30        | AlAsmaPro V2-30        | To Do   | 2       |
| [V2-31](V2-31-notifications-center.md)                   | Notifications centre                           | AlAsmaPro V2-31        | AlAsmaPro V2-31        | To Do   | 3       |
| [V2-F01](V2-F01-ebook-and-format-prices.md)              | E-book and format prices                       | —                      | —                      | To Do   | 2       |
| [V2-F02](V2-F02-book-report-error.md)                    | Report an error on the book page               | —                      | —                      | To Do   | 2       |
| [V2-F03](V2-F03-review-helpful-and-sort.md)              | Review «مفيد»/«إبلاغ» and review sort          | —                      | —                      | To Do   | 2       |
| [V2-F04](V2-F04-popular-and-top-rated-sort.md)           | Popular and top-rated sorts                    | —                      | —                      | To Do   | 1       |
| [V2-F05](V2-F05-cover-rating-filters-and-counts.md)      | Cover and rating filters, facet counts         | —                      | —                      | To Do   | 1       |
| [V2-F06](V2-F06-search-authors-and-events-tabs.md)       | Search tabs for authors and events             | —                      | —                      | To Do   | 2       |
| [V2-F07](V2-F07-most-searched.md)                        | «الأكثر بحثاً» in admin search                 | —                      | —                      | To Do   | 1       |
| [V2-F08](V2-F08-bestsellers-period.md)                   | Best-seller periods                            | —                      | —                      | To Do   | 1       |
| [V2-F09](V2-F09-authors-search.md)                       | Authors list search                            | —                      | —                      | To Do   | 1       |
| [V2-F10](V2-F10-events-news-book-link-registration.md)   | Events: news tab, book link, registration      | —                      | —                      | To Do   | 3       |
| [V2-F11](V2-F11-public-coupons-list.md)                  | Public coupons list                            | —                      | —                      | To Do   | 2       |
| [V2-F12](V2-F12-save-for-later.md)                       | Save for later in the cart                     | —                      | —                      | To Do   | 1       |
| [V2-F13](V2-F13-wishlist-bulk-actions.md)                | Wishlist clear and add available               | —                      | —                      | To Do   | 1       |
| [V2-F14](V2-F14-reading-goal-and-my-books.md)            | Reading goal and «كتبي»                        | —                      | —                      | To Do   | 2       |
| [V2-F15](V2-F15-profile-extra-fields-and-preferences.md) | Profile birth date, language, preferences      | —                      | —                      | To Do   | 1       |
| [V2-F16](V2-F16-account-delete.md)                       | Delete account                                 | —                      | —                      | To Do   | 1       |
| [V2-F17](V2-F17-customer-orders-stats.md)                | Customer orders stats                          | —                      | —                      | To Do   | 1       |
| [V2-F18](V2-F18-admin-abandoned-carts.md)                | Admin abandoned carts                          | —                      | —                      | To Do   | 1       |
| [V2-F19](V2-F19-admin-bulk-selection.md)                 | Admin bulk selection                           | —                      | —                      | To Do   | 5       |
| [V2-F20](V2-F20-admin-books-and-stock-gaps.md)           | Admin books and stock data gaps                | —                      | —                      | To Do   | 3       |
| [V2-F21](V2-F21-admin-alerts-search-and-type.md)         | Admin alerts search and type filter            | —                      | —                      | Done    | 1       |
| [V2-F22](V2-F22-admin-orders-inert-controls-and-bell.md) | Admin orders inert controls and bell           | —                      | —                      | To Do   | 2       |
| [V2-F23](V2-F23-customer-message-and-export.md)          | Customer message and export                    | —                      | —                      | Done    | 1       |
| [V2-F24](V2-F24-pre-order.md)                            | Pre-order for out-of-stock books               | —                      | —                      | To Do   | 3       |
| [V2-F25](V2-F25-bought-together-from-sales.md)           | Bought together from sales data                | —                      | —                      | To Do   | 1       |
| [V2-F26](V2-F26-whatsapp-buttons.md)                     | «اسأل عن الكتاب» and floating WhatsApp         | —                      | —                      | To Do   | 2       |
| [V2-F27](V2-F27-dark-mode.md)                            | Dark mode                                      | —                      | —                      | To Do   | 1       |
| [V2-F28](V2-F28-purchases-and-supply.md)                 | Purchases and supply                           | —                      | —                      | To Do   | 2       |
| [V2-F29](V2-F29-credit-sales-and-receivables.md)         | Credit sales and receivables                   | —                      | —                      | To Do   | 2       |
| [V2-F30](V2-F30-site-analytics-dashboard.md)             | Site analytics dashboard                       | —                      | —                      | To Do   | 1       |
| [V2-F31](V2-F31-admin-review-replies.md)                 | Admin replies to reviews                       | —                      | —                      | To Do   | 2       |
| [V2-F32](V2-F32-cms-preview-and-schedule.md)             | CMS preview and scheduled publish              | —                      | —                      | To Do   | 2       |
| [V2-F33](V2-F33-customer-coupons-and-quantity-offers.md) | Customer coupons and quantity offers           | —                      | —                      | To Do   | 3       |
| [V2-F34](V2-F34-admin-edit-customer.md)                  | Admin edits a customer account                 | —                      | —                      | To Do   | 1       |
| [V2-F35](V2-F35-google-sign-in.md)                       | Google (Gmail) sign-in, only if D9 says yes    | AlAsmaPro V2-35        | AlAsmaPro V2-35        | Blocked | 2       |
| [V2-F36](V2-F36-admin-shipping-screen-and-campaigns.md)  | Admin shipping screen and newsletter campaigns | AlAsmaPro V2-36, V2-37 | AlAsmaPro V2-36, V2-37 | To Do   | 0       |

## Parked by the owner

- [V2-19](V2-19-online-payment.md) (and so [V2-24](V2-24-packages-online-payment.md)): parked on 2026-12-16 until a
  payment gateway contract exists. No gateway has been chosen, so there is no API to wire yet.

## Screens and API

Every task has `### Screens and API` at the end of `## How`: one table per screen, 109 tables in all (the
Screens column above), and the main-spec line behind it quoted under `## Why`.

- Endpoint: an existing route, with path and field names exactly as in `src/shared/lib/api/openapi.json` (synced at
  a693eae, checked at 5008625).
- `planned · AlAsmaPro V2-NN`: a contract the paired backend file names (V2-04 header, V2-05 `rowVersion`, V2-19
  online `PaymentMethod` and webhook).
- `Qn` / Open Question: no contract yet; the backend V2 files name none for that screen, so the task asks for it.
- States: loading, empty, error, `soon` or `hidden` with the `features.ts` key, and the admin permission from
  `src/shared/config/admin-permissions.ts`.

## Future (outside V2)

The client document's «مؤجّلة للمستقبل» list and the V1 page §9 items with no spec detail: no task until Ziad moves
them into a version.

- Client document: policy pages, multiple warehouses, affiliate marketing, loyalty points, advanced campaigns, email
  and SMS marketing, complaints and tickets, contracts, barcode, editions, damaged books, wholesale, quotations, print
  orders, supplier accounts, returns and exchanges, accounting, e-invoicing.
- V1 page §9: audiobooks, free books, accessories and games, Marketplace, Redis L2 (backend only).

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
- Already V1 closing work: star breakdown ([T010](../v1/closing/phase-2-api-gaps/T010-review-star-breakdown.md)), offers
  countdown ([T011](../v1/closing/phase-2-api-gaps/T011-offers-countdown.md)), add bundle to cart
  ([T002](../v1/closing/phase-1-immediate-fixes/T002-bundle-add-to-cart-live.md)), editor pick and team picks
  ([T013](../v1/closing/phase-2-api-gaps/T013-book-of-the-month.md)), home banners
  ([T019](../v1/closing/phase-2-api-gaps/T019-quote-and-banners-placement.md)), dashboard numbers
  ([T012](../v1/closing/phase-2-api-gaps/T012-dashboard-extra-numbers.md)), shipping screen and newsletter campaigns
  (T038 (moved to V2)).

## Sources

Notion: "Version 2" (backend master list), Frontend Roadmap, Overview & Decisions, Open Questions, Design Coverage
Audit, Week F3, V1 Closing Plan. Main spec for the `## Why` quotes: the client document «موقع ومتجر دار الأسمى للنشر
والتوزيع», the V1 page «الأسمى برو – فيرجن 1» and the V2 page «Version 2 – Al-Asma Pro (كل المؤجّل من V1)».
Code facts are from commit c225f6b; Screens and API and V2-F24 to V2-F34 from 5008625.
