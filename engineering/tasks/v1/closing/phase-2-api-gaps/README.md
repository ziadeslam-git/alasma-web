# Phase 2 · فجوات API (API gaps)

Status: In Progress · 40/42 Done

## Goal

Notion plan section 3 «المرحلة B: فجوات API (باك أولاً ثم فرونت)» and every later backend delivery that the frontend
then wires: each backend task ships the endpoint + `openapi.json` + a test, then the frontend runs `pnpm api:sync`
and wires it. Covers the B-x ← F-x pairs, backend Tasks 1 to 5, B-04a/b, B-06, the 2026-12-13 corrections (sort,
language, quote of the day, banners, confirm email change: FE-5 to FE-8) and FE-9 (2026-12-14: dashboard figures,
discount end and countdown, book of the month and editor's pick, book quotes, expected delivery date, star
breakdown). Frontend tasks here; the paired backend tasks live in AlAsmaPro.

## How this phase ran

- Pairing rule (plan section 1): «كل مهمة باك ليها مهمة فرونت مرتبطة برقم (B-x ← F-x)». The backend delivers first;
  the frontend never builds on a field that is not in `src/shared/lib/api/openapi.json`.
- Contract sync: `pnpm api:sync` then `pnpm api:types`; `pnpm api:check` in CI keeps `schema.d.ts` in step. The last
  sync is a693eae (2026-12-14), which brought `ratingDistribution`, `discountEndsAt`, the dashboard month figures,
  `/highlights`, `/books/{slug}/quotes` and `expectedDeliveryDate`.
- Backend deliveries already wired in the frontend before this phase (module where each is used, read at a693eae):

| Backend delivery                                                                  | Frontend                                                                                                                                                              |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Task 1: `Quote.pageNumber`, `Banner.buttonText`, `Event.kind`, `Review.title`     | `admin-quotes/quote-form.tsx`, `admin-banners`, `home-banners.tsx`, `admin-events`, `events`, `reviews-list.tsx`                                                      |
| Task 2: audit details, `q`, export, `/admin/staff/options`, notifications-log `q` | `admin-audit-log/api/audit-api.ts` (T014)                                                                                                                             |
| Task 3: package-request counts, bulk status, reply                                | `admin-package-requests/api/requests-api.ts`                                                                                                                          |
| Task 4: users export and message                                                  | `admin-users/api/users-api.ts`, `message-dialog.tsx`                                                                                                                  |
| Task 5: reviews bulk, `averageRating`, `subscribedCount`                          | `admin-reviews/api/reviews-api.ts`, T007                                                                                                                              |
| B-04a: coupon `bookIds` / `categoryIds`                                           | `admin-pricing/components/coupon-targets.tsx`, `lib/coupon-form.ts`                                                                                                   |
| B-04b: `discountStartsAt` / `discountEndsAt` on the price edit                    | `admin-books/api/admin-book-ops-api.ts`                                                                                                                               |
| B-06: `firstName` / `lastName` in `/me`                                           | `account/components/profile-form.tsx`; `profile-extra-fields` (soon) now gates only birth date and language, its comment in `features.ts` still names first/last name |

- Cross-repo pairs: AlAsmaPro T001 → T011, T002 → T012, T003 → T013, T004 (order email design) → T041, T009 → T014
  and T015, T012 → T007, T022 → T028; AlAsmaPro T005 (remove `openAlerts`) waits on this repo
  (`admin-dashboard/components/action-cards.tsx` still reads `openAlerts`).
- Ziad's review rounds: after FE-6/FE-7 (2026-12-13) the banners and the quote went back to `soon`; on 2026-12-14
  the quote of the day went live with a header link and the book of the month became the first best seller, later
  the owner's pick (FE-9).
- FE-9 gates (Notion, 2026-12-14): 2402 tests, typecheck, lint, lint:css, format and api:check green; Playwright
  subset 149 passed, 55 skipped. The full e2e run on CI then failed on the home frame spec (T013 Bugs).

## Tasks

| ID                                                    | Task                                                                                   | Depends on               | Status      |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------ | ----------- |
| [T007](T007-average-rating-and-subscriber-cards.md)   | كارت متوسط التقييم وكارت المشتركين في النشرة (F-B1 · F-B2)                             | —                        | Done        |
| [T014](T014-audit-details-modal.md)                   | نافذة تفاصيل سجل التدقيق (F-B3)                                                        | —                        | Done        |
| [T015](T015-audit-user-filter.md)                     | فلتر المستخدم في سجل التدقيق (F-B4)                                                    | —                        | Done        |
| [T016](T016-orders-counts.md)                         | كروت الطلبات من /admin/orders/counts (F-B5)                                            | —                        | Done        |
| [T021](T021-confirm-email-change-page.md)             | صفحة تأكيد تغيير الإيميل (F-B6 · FE-8)                                                 | —                        | Done        |
| [T028](T028-sort-and-language-filter.md)              | ترتيب الأكثر مبيعاً والأقدم وفلتر اللغة (FE-5)                                         | —                        | Done        |
| [T019](T019-quote-and-banners-placement.md)           | مكان اقتباس اليوم والبانرات في الرئيسية (FE-6 · FE-7)                                  | —                        | Done        |
| [T010](T010-review-star-breakdown.md)                 | توزيع النجوم في «آراء القراء» (FE-9)                                                   | —                        | Done        |
| [T011](T011-offers-countdown.md)                      | عداد العروض (FE-9)                                                                     | —                        | Done        |
| [T012](T012-dashboard-extra-numbers.md)               | أرقام الداشبورد: الكتب المباعة، عملاء جدد، طرق الدفع، هدف الشهر، الشهر اللي فات (FE-9) | —                        | Done        |
| [T013](T013-book-of-the-month.md)                     | كتاب الشهر واختيار المحرر في الرئيسية (FE-9)                                           | —                        | Done        |
| [T039](T039-book-quotes-on-book-page.md)              | اقتباسات الكتاب في صفحة الكتاب (FE-9)                                                  | —                        | Done        |
| [T040](T040-expected-delivery-date.md)                | تاريخ التسليم المتوقع (FE-9)                                                           | —                        | Done        |
| [T041](T041-email-logo-asset.md)                      | لوجو الإيميل `public/brand/logo-alasma-email.png`                                      | —                        | In Progress |
| [T043](T043-alerts-count-and-payment-method-error.md) | عداد التنبيهات ورسالة طرق الدفع                                                        | AlAsmaPro                | Done        |
| [T044](T044-notify-me-button.md)                      | زرار «أبلغني» للكتاب اللي مخزنه صفر                                                    | AlAsmaPro                | Done        |
| [T045](T045-my-books-page.md)                         | صفحة «كتبي» (الكتب المشتراة)                                                           | AlAsmaPro                | Done        |
| [T046](T046-cart-reminder-unsubscribe-page.md)        | صفحة إيقاف تذكيرات السلة                                                               | AlAsmaPro T036           | Done        |
| [T047](T047-stock-notify-me-count.md)                 | عدد طلبات «أبلغني» في المخزون                                                          | AlAsmaPro T039           | Done        |
| [T048](T048-cart-quantity-no-flash.md)                | تغيير كمية السلة بدون وميض                                                             | —                        | Done        |
| [T049](T049-wishlist-grid-card-size.md)               | حجم كارت المفضلة وكتبي                                                                 | —                        | Done        |
| [T050](T050-wishlist-bulk-actions.md)                 | تفريغ المفضلة وأضف المتاح للسلة                                                        | AlAsmaPro bulk endpoints | Done        |
| [T051](T051-category-filter-tree-lines.md)            | خط الشجرة في فلتر أقسام المتجر                                                         | T035                     | Done        |
| [T052](T052-account-menu-redesign.md)                 | إعادة تصميم قايمة الحساب                                                               | T045                     | Done        |
| [T053](T053-wishlist-card-and-login-polish.md)        | كارت المفضلة بالغلاف الكامل وتحسين صفحات الدخول                                        | T049                     | Done        |
| [T054](T054-admin-book-isbn-strip.md)                 | تنضيف الـISBN قبل الحفظ في نموذج الكتاب                                                | —                        | Done        |
| [T055](T055-sort-popular.md)                          | تشغيل ترتيب «الأكثر رواجاً»                                                            | —                        | Done        |
| [T056](T056-news-page-banners.md)                     | البانرات داخل صفحة الأخبار                                                             | موافقة Ziad على التصميم  | Done        |
| [T057](T057-where-to-find-books.md)                   | أين تجد كتبنا (نقاط البيع)                                                             | endpoints الباك          | Done        |
| [T058](T058-admin-order-sheet.md)                     | تفاصيل الطلب كشاشة عايمة                                                               | —                        | Done        |
| [T059](T059-home-sections-admin.md)                   | أقسام الرئيسية: ترتيب وإخفاء                                                           | V2-27 backend            | Done        |
| [T060](T060-team-picks.md)                            | ترشيحات الفريق: اختيار الكتب من الأدمن وعرضها                                          | backend T045             | Done        |
| [T061](T061-admin-ux-polish.md)                       | تحسينات UX في الأدمن: العين، اللودينج، شيت الطلب                                       | —                        | Done        |
| [T062](T062-admin-view-order-page.md)                 | «عرض الأدمن» يظهر للأدمن المحدود فقط                                                   | —                        | Done        |
| [T064](T064-no-order-delete.md)                       | لا حذف للطلبات: «إلغاء الطلب» مكان «حذف»                                               | —                        | Done        |
| [T065](T065-documents-screen.md)                      | شاشة مستندات الطلبات: جدول + عين + فاتورة/إيصال/بوليصة (خطة)                           | PDF باك أولاً            | To Do       |
| [T066](T066-reserve-now.md)                           | «احجز الآن» للكتاب النافد + طلبات الحجز في الأدمن                                      | AlAsmaPro T049           | Done        |
| [T067](T067-home-stores-section.md)                   | قسم «أين تجد كتبنا» في الرئيسية                                                        | AlAsmaPro T050           | Done        |
| [T068](T068-abandoned-carts.md)                       | شاشة السلات المتروكة                                                                   | AlAsmaPro T050           | Done        |
| [T069](T069-login-timeout.md)                         | مهلة طلب تسجيل الدخول على النت البطيء                                                  | none                     | Done        |
| [T070](T070-admin-notifications-bell.md)              | جرس إشعارات الأدمن                                                                     | AlAsmaPro T050           | Done        |
| [T071](T071-home-recommendations.md)                  | «مقترحة لك» للعميل في الرئيسية                                                         | AlAsmaPro T050           | Done        |

## Phase acceptance

- [x] B-1/B-2 → F-B1/F-B2: average rating and newsletter subscribers cards — evidence: T007
- [x] B-3 → F-B3: audit details dialog — evidence: T014
- [x] B-4 → F-B4: staff filter from `/admin/staff/options` — T015
- [x] B-5 → F-B5: order cards from `/admin/orders/counts` — T016 (two calls, see its Notes)
- [x] B-6 → F-B6: `/confirm-email-change` and `email-change` live — evidence: T021
- [x] FE-5: best seller and oldest sort, language filter — evidence: T028
- [x] FE-6/FE-7: quote of the day live; banners hidden until a design exists — T019
- [x] FE-9: star breakdown, countdown, dashboard figures, book quotes, delivery date — evidence: T010, T011, T012,
      T039, T040
- [x] FE-9: book of the month and editor's pick with a green e2e run — T013 Done (2026-12-14)
- [ ] FE-9 leftover: the email logo file — T041 In Progress (file added, deploy check left)
- [ ] Ziad's real-API e2e for the flags turned live in this phase — not run
