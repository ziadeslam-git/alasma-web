# BRD · alasma-web (business requirements, frontend side)

What the store must let each user do, seen from the web app. The API (AlAsmaPro) owns the business logic and
the money; this app shows what the API returns and enforces nothing that the API does not also enforce. Sources: the
Notion pages Overview & Decisions, Routes & Pages Map, Open Questions & Conflicts and V1 Closing Plan, checked
against `src/` and `src/shared/config/features.ts` at commit `3410f14`; V1 scope refreshed at `a693eae`.

## Product

Storefront, customer area and dashboard for an Arabic publishing house (دار الأسمى), one Next.js app, RTL first.

| Area          | Route group     | Rendering                                  | Who                       |
| ------------- | --------------- | ------------------------------------------ | ------------------------- |
| Storefront    | `(site)`        | Server, ISR, indexable (SEO أولوية أساسية) | Everyone                  |
| Sign-in       | `(auth)`        | Client forms, noindex                      | Visitors                  |
| Customer area | `(account)`     | Client, noindex, `force-dynamic`           | Signed-in customers       |
| Dashboard     | `(admin)/admin` | Client, noindex, `force-dynamic`           | Staff roles by permission |
| Dev pages     | `(dev)`         | Development only, 404 in production        | Developers                |

Out of the frontend's scope: email templates (`EmailOrder`, `EmailMore` frames are a reference for the backend) and
every money calculation.

## Users

| User            | Role in `GET /me` | Can do                                                                                                                                                        |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitor         | none              | Browse and search books, authors, categories, offers, events, static pages, publishing packages; subscribe to the newsletter                                  |
| Customer        | `Customer`        | All of the above + cart, checkout, orders, payment proof, addresses, wishlist, reviews, profile, manuscript request                                           |
| Admin           | `Admin`           | Dashboard pages allowed by the user's permissions (role permissions + per-user grants − revocations); sees a flagged-off section hidden                       |
| Owner           | `SuperAdmin`      | Everything; sees a flagged-off section dimmed with «قريباً»; the only one who reviews publisher-staff requests and assigns staff                              |
| Publisher staff | `PublisherStaff`  | `BookRequests.Submit`: works only on the books of the linked publishers (1 to 50); every add or edit is a request «بانتظار المراجعة» until SuperAdmin accepts |
| Developer       | `Developer`       | `/admin/dev`: backend feature flags                                                                                                                           |

A user whose only role is `Customer` never gets the admin frame (`hasStaffRole` in `src/shared/config/admin-permissions.ts`).

## Journeys

1. **Visitor discovers a book:** `/` → `/books` (search `?q=`, filters, sort) or `/categories/[slug]` or
   `/authors/[slug]` → `/books/[slug]` (price, stock state, reviews, related books, bundle, author's other works).
2. **Customer buys:** add to cart (a visitor is sent to `/login`; no guest checkout) → `/cart` (warnings from the API:
   out of stock, price changed) → `/checkout` (address and governorate, coupon, `ManualTransfer` or `CashOnDelivery`,
   totals from `POST /checkout/preview`) → order created with an `Idempotency-Key` → `/checkout/success/[orderId]`
   (transfer numbers, receipt upload).
3. **Customer follows an order:** `/account/orders` → `/account/orders/[id]`: timeline, edit (only when `canEdit`),
   cancel (only when `canCancel`), upload payment proof, open invoice (Confirmed to Delivered) and payment receipt.
   Order e-mails link to `/orders/[id]`, which redirects there.
4. **Account:** register → confirm email (`/confirm-email`, resend with cooldown) → profile, change password, sign out
   of every device, change email (confirmed on `/confirm-email-change`), addresses, wishlist.
5. **Author submits a manuscript:** `/publish` → package → manuscript form (multipart, signed in).
6. **Staff runs the store:** same `/login`, redirected by role → `/admin`: orders (confirm, prepare, ship, deliver,
   cancel by `allowedActions`), payments review, prints, books and stock, content, people, reports, settings.
7. **Publisher staff:** limited dashboard → book change requests → SuperAdmin reviews at `/admin/book-requests`
   (compare, edit then accept, or reject with a reason).

## Pages

### Storefront `(site)`

| Route                                               | The user can                                                                                                      |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `/`                                                 | See featured, new arrivals, categories, most popular, book of the month, quote of the day, next event             |
| `/books`                                            | Search (`q`), filter (category with children, author, publisher, price, in stock, discount, language), sort, page |
| `/books/[slug]`                                     | Read the book, see price and stock state, add to cart, buy now, wishlist, read and write reviews                  |
| `/library`                                          | Browse the house's own books (`GET /books?scope=library`)                                                         |
| `/authors`, `/authors/[slug]`                       | House authors only (404 for a non-house author), their books                                                      |
| `/categories`, `/categories/[slug]`                 | Category tree and one category's books with breadcrumb                                                            |
| `/bestsellers`                                      | Best sellers (one 90-day ranking)                                                                                 |
| `/offers`                                           | Bundles and discounted books (prices and savings from the API)                                                    |
| `/events`, `/events/[slug]`                         | Events with JSON-LD Event                                                                                         |
| `/publish`                                          | Publishing packages (sections, packages) and the manuscript form                                                  |
| `/pages/[key]`                                      | about, contact, privacy-policy, terms, shipping-policy, return-policy, payment-methods, faq                       |
| `/cart`, `/checkout`, `/checkout/success/[orderId]` | Cart, checkout, order success (signed in)                                                                         |
| `/orders/[id]`                                      | Redirect from order e-mails to `/account/orders/[id]`                                                             |

### Sign-in `(auth)`

`/login` (customers and staff, no "remember me", session 7 days), `/register`, `/forgot-password` (same answer
always), `/reset-password`, `/confirm-email`, `/confirm-email-change`, `/newsletter/unsubscribe`.

### Customer area `(account)`

`/account` (overview), `/account/profile`, `/account/addresses`, `/account/orders`, `/account/orders/[id]`,
`/account/wishlist`.

### Dashboard `(admin)/admin`

| Route                                                                            | Permission (backend name)                                       |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `/admin`                                                                         | `Dashboard.View` + flag `Reports.Dashboard`                     |
| `/admin/orders`, `/admin/orders/[id]`, `/admin/payments`, `/admin/orders/prints` | `Orders.View` (actions by permission)                           |
| `/admin/alerts`                                                                  | `Alerts.View` + flag `Orders.Alerts`                            |
| `/admin/books`, `/admin/books/new`, `/admin/books/[id]`                          | `Books.Edit` or `BookRequests.Submit`                           |
| `/admin/stock`                                                                   | `Books.ManageStock`                                             |
| `/admin/book-requests`                                                           | `Roles.Manage` or `BookRequests.Submit`                         |
| `/admin/authors`, `/admin/categories`, `/admin/publishers`                       | `Authors.Manage`, `Categories.Manage`, `Publishers.Manage`      |
| `/admin/discounts`, `/admin/coupons`, `/admin/bundles`                           | `Books.EditPrice`, `Coupons.Manage`, `Bundles.Manage`           |
| `/admin/shipping/zones`, `/admin/settings`, `/admin/pages`                       | `Shipping.Manage`, `Settings.Manage`, `Pages.Manage`            |
| `/admin/banners`, `/admin/quotes`, `/admin/events`                               | `Content.Manage` + their Marketing flags                        |
| `/admin/highlights` (book of the month, editor's pick)                           | `Content.Manage`                                                |
| `/admin/reviews`, `/admin/reservations`, `/admin/newsletter`                     | `Reviews.Moderate`, `Reservations.Manage`, `Subscribers.View`   |
| `/admin/packages`, `/admin/publishing-requests`                                  | `Packages.Manage`, `PackageRequests.Manage`                     |
| `/admin/users`, `/admin/team`, `/admin/team/[id]`, `/admin/team/publishers`      | `Users.View` (`/admin/team/[id]`: a single admin's permissions) |
| `/admin/permissions`, `/admin/audit-log`, `/admin/reports`                       | `Roles.Manage`, `Audit.View`, `Reports.View`                    |
| `/admin/dev`                                                                     | role `Developer` only                                           |
| `/admin/menu`                                                                    | the full menu (AdmMore)                                         |

Exact keys: `src/modules/admin-shell/nav/nav-config.ts` and `src/shared/config/admin-permissions.ts`.

## Business rules the UI enforces

- 🔒 الواجهة لا تحسب أسعارًا ولا خصومات ولا شحنًا ولا إجماليات: totals come from `/checkout/preview` and order
  `pricing`, coupon messages from `/coupons/validate`.
- Stock is shown as متاح / كمية قليلة / نفد (`InStock`, `LowStock`, `OutOfStock`), never the number.
- No guest checkout; buying needs a confirmed email (403 `email_not_confirmed` → «أكّد بريدك» with resend).
- Payment methods: `ManualTransfer` (Vodafone Cash and InstaPay numbers from `GET /payment-methods`) and
  `CashOnDelivery`. Visa and Fawry = قريباً.
- Payment proof: jpg, png or webp up to 5MB; manuscript file up to 25MB (checked before upload; the API decides).
- Order buttons come only from `canCancel` / `canEdit` (customer) and `allowedActions` (admin). Order edit sends only
  the changed fields; the governorate changes only in `PendingPayment`.
- One `Idempotency-Key` per purchase attempt, kept in `sessionStorage` 30 minutes so a reload never makes a second order.
- Hiding a button is not security: the API answers 403 and the UI refetches `/me`.
- A flagged-off section: owner sees it dimmed with «قريباً», an Admin does not see it.
- Admin edits send `rowVersion`; a 409/412 opens the ConflictDialog. Entities without `rowVersion` warn «آخر كتابة تكسب».
- Stock changes are movements (type, quantity delta, reason), not a direct number.
- Price and status of a book are separate actions with separate permissions.
- Public page size ≤ 48, admin ≤ 100. Latin digits for every number; the currency is the Egyptian pound.
- Publisher staff changes take effect only after SuperAdmin accepts; `Roles.Manage` is never granted per user.

## V1 scope

### Live

Catalog (search, basic filters and sorts incl. `bestseller` and `oldest`, language filter), book page with reviews and
wishlist, authors, categories, library, best sellers and book of the month, offers and bundles listing, events, quote
of the day, newsletter, static pages, publishing packages and manuscript request, auth incl. resend confirmation and
email change, cart, checkout, orders, payment proof, invoice and receipt, profile, the whole dashboard listed above.
Added at `a693eae`: review star breakdown, the owner's book of the month and editor's pick (`/admin/highlights`),
the discount countdown on offers and the book page, book quotes on the book page, the expected delivery date on an
order, and the dashboard month figures and sales goal.

### Soon (dimmed, inert, «قريباً»)

E-book format and per-format prices, sample PDF, report error, short link, review helpful vote,
review sort, notify-me, compare, wishlist clear-all and add-available, English switch, popular and top-rated sort,
cover-type and rating filters, facet counts, search tabs for authors and events, home banners, team picks,
events/news tabs, event book link, event registration, best-sellers period tabs, online payment, public coupons, save
for later, bundle add-to-cart, authors search, profile extra fields (birth date and language), reading preferences,
account delete, orders stats cards, where-to-find.

### Hidden (not planned)

`quick-view`, `notifications-center`, `reading-goal`, `my-books`.

The single source is `src/shared/config/features.ts`. A `soon` flag turns `live` only after backend and frontend are
both delivered and the real-API e2e passed on Ziad's machine.

## Decisions

| #   | Decision                                                                                                  | Status                                     |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| B1  | Next.js للفرونت و.NET 10 API للباك، فصل تام عبر HTTP فقط                                                  | Accepted                                   |
| B2  | الموقع العام والداشبورد مشروع واحد (الداشبورد تتحكم في محتوى الموقع)                                      | Accepted                                   |
| B3  | ظهور الدار والكتب في محركات البحث أولوية أساسية: الصفحات العامة من السيرفر                                | Accepted                                   |
| B4  | قاعدة قريباً: كل ما في التصميم وخارج V1 يظهر مطفي بعلامة قريباً، بلا بيانات وهمية ولا API ولا رابط        | Accepted                                   |
| B5  | الفرونت يُبنى فقط على باك إند اتسلّم واتختبر؛ MSW للاختبارات فقط                                          | Accepted                                   |
| B6  | الكتاب نسخة واحدة مطبوعة بسعر واحد في V1؛ الإلكتروني وصيغ الأسعار = قريباً                                | Accepted                                   |
| B7  | الدفع: ManualTransfer وCOD؛ Visa وFawry قريباً                                                            | Accepted                                   |
| B8  | البحث = `/books?q=` (كتب فقط)؛ تبويبا المؤلفين والأحداث قريباً                                            | Accepted                                   |
| B9  | دخول واحد `/login` والتحويل حسب الدور، من غير «تذكرني» (الجلسة 7 أيام)                                    | Accepted                                   |
| B10 | الأرقام لاتينية                                                                                           | Accepted                                   |
| B11 | النسخة الإنجليزية (LTR) خارج V1، والبنية جاهزة لـ i18n                                                    | Accepted                                   |
| B12 | المقارنة ومركز الإشعارات خارج V1                                                                          | Accepted                                   |
| B13 | «كتاب الشهر» = أول كتاب في الأكثر مبيعاً، والتقييم مش داخل في الحساب                                      | Accepted                                   |
| B14 | صلاحيات لكل أدمن لوحده: الفعّالة = الدور + المنح − السحب، وRoles.Manage عمره ما يتمنح                     | Accepted                                   |
| B15 | موظف دار النشر الخارجية يتربط بدار أو أكتر، وSuperAdmin بس اللي يعيّنه؛ كل تعديل منه طلب بانتظار المراجعة | Accepted                                   |
| B16 | تفاصيل سجل التدقيق (القديم/الجديد) في V1                                                                  | Accepted                                   |
| B17 | شارة «إصدار الدار» (isOwn) مدالية ذهبية بالريشة في ركن الغلاف                                             | Proposed (مستنية «نفّذ» من Ziad)           |
| B18 | البانرات متوصلة بالـ API لكن «قريباً» لحد ما التصميم يدّيها مكان؛ اقتباس اليوم ظاهر                       | Accepted (المكان المؤقت مستني موافقة Ziad) |
| B19 | صندوق طرق الدفع في الداشبورد يفضل «قريباً»؛ علامة قريباً على خانات التحديد شارة ظاهرة                     | Accepted                                   |
| B20 | مفيش Vercel Pro: Vercel تجريبي لحد النقل على سيرفرات الدار                                                | Accepted                                   |
| B21 | الأدمن العادي يشوف الداشبورد؟ (الافتراضي لأ)                                                              | Open                                       |
| B22 | تفعيل Reports.Export للمالك عند التسليم                                                                   | Open                                       |
| B23 | إخفاء أقسام الرئيسية الباهتة (كتاب الشهر، اختيار المحرر، اختيارات الفريق)                                 | Open                                       |
| B24 | تغيّر السعر في نافذة صغيرة قبل قفل الكتب (expectedTotal و409 price_changed)                               | Open                                       |

## Open questions

- B-34 وB-35 مش موجودين في جدول البنود: محتاج توضيح Ziad.
- إزالة `openAlerts` القديم من ملخص الداشبورد (هيكسر أي عميل بيقراه): قرار Ziad.
- الإيصال اللي كان بينزل صورة شخص: السبب لسه ما اتأكدش، محتاج تجربة من Ziad.
- محتاج باك: شاشة الشحن، السلات المتروكة، أين تجد الكتب، إرسال حملات النشرة، اختيارات الفريق. (تاريخ انتهاء الخصم،
  أرقام الداشبورد، اختيار المحرر وتوزيع النجوم اتسلّموا في `a693eae`.)
- لوجو الإيميل PNG: الباك مستني `/brand/logo-alasma-email.png` ومش موجود في `public/brand` (T041).

## Notion vs code

- B19 «صندوق طرق الدفع يفضل قريباً» (2026-12-09) vs code at `a693eae`: the dashboard payment box shows the real
  `revenueByPaymentMethod` values (T012). Needs Ziad's confirmation.
- B13 «كتاب الشهر = أول كتاب في الأكثر مبيعاً» vs code: the owner's pick from `GET /highlights` comes first; the best
  seller is the fallback only (T013).
- `features.ts` comments that no longer match the code: `home-book-of-month` says "the best seller";
  `offers-countdown` is `soon` but nothing reads it (the countdown renders whenever `discountEndsAt` is set);
  `profile-extra-fields` says first/last name, but it gates only birth date and language now.
- The Notion Overview proposed TanStack Query and React Hook Form + Zod; the code uses neither ([TRD.md](TRD.md#stack)).
- The Notion Design → Code page says "rebuild, do not copy HTML"; `CLAUDE.md` says frames are code to port (D-FRAMES).

## Sources

- Notion: Frontend Overview & Decisions, Routes & Pages Map, Open Questions & Conflicts, SRS (FR and NFR), V1 Closing
  Plan (incl. «📌 لسه مفتوح», FE-9, «⚠️ غلطات حصلت», Ziad's admin notes). Content transferred, no links.
- Code: `src/shared/config/features.ts`, `src/shared/config/admin-permissions.ts`,
  `src/modules/admin-shell/nav/nav-config.ts`, `src/app/**`, the module files named above.
- Tasks: [`tasks/v1/closing/README.md`](tasks/v1/closing/README.md) for what still blocks V1.
