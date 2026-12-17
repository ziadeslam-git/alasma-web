# ERD · alasma-web (client-side data model)

The web app has no database. The database and its schema are owned by the backend repo (AlAsmaPro, its own
`engineering/ERD.md`). This file is the model the frontend **consumes**: the DTOs of the committed contract
`src/shared/lib/api/openapi.json` (221 paths, 348 schemas at commit `a693eae`), how they relate, and which fields
and pages really use them. Types come only from `schema.d.ts` (`components['schemas'][...]`), never by hand.

"Fields used" lists the fields the consuming module's non-test code reads, found by searching that module for each
property of the DTO. "Not used" fields exist in the contract and are not read anywhere in that module.

## Conventions

- Types: `components['schemas']['XDto']`, aliased inside the module (its `types.ts` where it has one); request paths
  typed by `paths`. Never a hand-written shape (FE-ADR-4).
- Money: numbers from the API, shown through `src/shared/lib/format` in Egyptian pounds with Latin digits; the UI
  never computes a price, discount, shipping or total.
- Times: ISO strings from the API, shown through `formatDate` and the other helpers in `src/shared/lib/format`.
- Ids: `int` for most entities; orders are addressed by `id` in routes and shown by `orderNumber`; slugs for public
  pages (Arabic, encoded by `routes.ts`); static pages by `key`.
- Enums: string unions from the contract (`OrderStatus`, `PaymentStatus`, `BookStockStatus`…); their Arabic labels
  live in `ar.json`.
- Concurrency: admin edits echo `rowVersion`; 409/412 opens the ConflictDialog.
- Lists: `PagedResultOf<T>`; see [Dashboard read models](#dashboard-read-models) for page sizes.

## Diagram

```mermaid
erDiagram
  USER ||--o| CART : owns
  USER ||--o{ ADDRESS : has
  USER ||--o{ ORDER : places
  USER ||--o{ WISHLIST_ITEM : saves
  USER ||--o{ REVIEW : writes
  USER ||--o{ PACKAGE_REQUEST : submits
  USER ||--o{ RESERVATION : holds
  PUBLISHER ||--o{ BOOK : publishes
  BOOK }o--o{ AUTHOR : "contributor (role)"
  BOOK }o--o{ CATEGORY : "in (one primary)"
  CATEGORY ||--o{ CATEGORY : children
  BOOK ||--o{ REVIEW : receives
  BOOK ||--o{ STOCK_MOVEMENT : moves
  BOOK ||--o{ RESERVATION : reserved
  BOOK ||--o{ WISHLIST_ITEM : listed
  BUNDLE }o--o{ BOOK : contains
  CART ||--o{ CART_LINE : has
  CART_LINE }o--o| BOOK : "kind Book"
  CART_LINE }o--o| BUNDLE : "kind Bundle"
  ADDRESS }o--|| SHIPPING_ZONE : "in governorate"
  ORDER ||--|{ ORDER_ITEM : has
  ORDER_ITEM }o--o| BOOK : "type Book"
  ORDER_ITEM }o--o| BUNDLE : "type Bundle (components)"
  ORDER ||--|| ORDER_ADDRESS : "ships to"
  ORDER_ADDRESS }o--|| SHIPPING_ZONE : zone
  ORDER ||--o{ ORDER_PAYMENT : paid
  ORDER ||--o| ORDER_SHIPMENT : shipped
  ORDER ||--o{ ORDER_TIMELINE_STEP : history
  ORDER }o--o| COUPON : "couponCode"
  ORDER ||--o{ ORDER_ALERT : raises
  PACKAGE_SECTION ||--o{ PACKAGE : groups
  PACKAGE ||--o{ PACKAGE_REQUEST : chosen
  MANUSCRIPT_TYPE ||--o{ PACKAGE_REQUEST : typed
  PUBLISHER ||--o{ BOOK_CHANGE_REQUEST : scope
  BOOK |o--o{ BOOK_CHANGE_REQUEST : targets
  QUOTE }o--o| BOOK : "link Book"
  QUOTE }o--o| AUTHOR : "link Author"
```

Standalone (no relation the UI follows): `EVENT`, `BANNER`, `STATIC_PAGE`, `SUBSCRIBER`, `AUDIT_LOG`,
`FEATURE_FLAG`, `STORE_SETTING`.

## Catalog

### Book

- DTOs: `BookCardDto` (lists, cards), `BookDetailsDto` (book page), `BookAuthorDto`, `BookCategoryDto`,
  `BookPublisherDto`, `BookSuggestionDto` (search box), `BookOptionDto` (admin pickers), `BookAdminListItemDto`,
  `BookAdminDetailsDto` (admin).
- Fields used (`catalog`, `home`): `id`, `slug`, `title`, `authors`, `coverImageUrl`, `price`, `finalPrice`,
  `discountPercent`, `stockStatus`, `isFeatured`, `isNew`, `isOwn`; details add `description`, `isbn`, `language`,
  `pageCount`, `publishYear`, `coverType`, `publisher`, `categories`, `ratingAverage`, `ratingCount`.
- `discountEndsAt` (`BookCardDto`, `BookDetailsDto`): read by `catalog` (card «until» line, book page countdown) and
  `offers` (countdown to the earliest end); set through `ChangeBookPriceRequest` in `admin-books`.
- `BookQuoteDto` (`GET /books/{slug}/quotes`, `catalog/api/get-book-quotes.ts`): `text`, `speaker`, `pageNumber`,
  shown by `book-quotes.tsx` on `/books/[slug]`.
- Not used on the book page: `images` (read only by `admin-books`).
- `BookAuthorDto`: `name`, `role` (`Author`, `Translator`, `Editor`, `Illustrator`), `pageSlug` (author page
  link), `shortBio`, `displayOrder`. `BookCategoryDto`: `id`, `slug`, `name`, `isPrimary`.
- Enums: `BookStockStatus` `InStock` | `LowStock` | `OutOfStock`; `BookStatus` `Draft` | `Published` | `Hidden` |
  `OutOfPrint` (admin); `BookLanguage`, `CoverType`.
- Modules → pages: `catalog` → `/books`, `/books/[slug]`, `/library`, `/bestsellers`, `/categories/[slug]`,
  `/authors/[slug]`, wishlist and order screens (its `BookCard`); `home` → `/`; `search` → search overlay;
  `books-seo` → book metadata and JSON-LD; `admin-books`, `admin-stock`, `admin-pricing` → dashboard.

### Author

- DTOs: `AuthorListItemDto`, `AuthorDetailsDto`, `AuthorSuggestionDto`, `AuthorOptionDto`, `AuthorAdminListItemDto`,
  `AuthorAdminDetailsDto`.
- Fields used (`authors`): `id`, `slug`, `name`, `photoUrl`, `shortBio`; details add `fullBio`, `books`.
- `socialLinks` on `AuthorDetailsDto`: a JSON string, read by `authors` to draw the platform links.
- A book's author links to an author page only when `BookAuthorDto.pageSlug` is set; `getAuthor` returns `null`
  (→ not found) when `GET /authors/{slug}` answers 400 or 404.
- Pages: `/authors`, `/authors/[slug]`; admin `/admin/authors…` (`admin-taxonomy`).

### Category

- DTOs: `CategoryNodeDto` (tree), `CategoryDetailsDto`, `CategorySummaryDto`, `CategoryAdminDto`.
- Fields used (`catalog`): `id`, `slug`, `name`, `imageUrl`, `bookCount`, `children`; details add `breadcrumb`.
- Pages: `/categories`, `/categories/[slug]`, the `/books` filter; admin `/admin/categories`.

### Publisher

- DTOs: `PublisherDto`, `BookPublisherDto`, `PublisherAdminListItemDto`, `PublisherStaffDto`.
- Fields used (`catalog`): `id`, `slug`, `name`, `logoUrl`, `bookCount`, `isOwn`.
- `BookPublisherDto.shortDescription` is read only by `admin-taxonomy`.
- Pages: `/books` filter, book page; admin `/admin/publishers`, `/admin/team/publishers`.

### Review

- DTOs: `BookReviewsDto` (paged list + `ratingDistribution`), `RatingCountDto`, `PublicReviewDto`,
  `CreateReviewRequest`, `AdminReviewDto`, `AdminReviewCountsDto`.
- Fields used (`reviews`): `title`, `comment`, `rating`, `displayName`, `createdAt`.
- `ReviewStatus` `Pending` | `Approved` | `Rejected` (admin moderation). `ratingDistribution` feeds the star bars
  (`reviews/components/rating-bars.tsx`, flag `review-distribution` live).
- Pages: `/books/[slug]`; admin `/admin/reviews`.

### Bundle

- DTOs: `BundleDto`, `BundleBookDto`, `BundleAdminListItemDto`, `BundleAdminDetailsDto`.
- Fields used (`offers`): `id`, `slug`, `title`, `description`, `price`, `booksTotal`, `saving`, `books` (→ `book`).
- Not used: `imageUrl`, `savingPercent`, `startsAt`, `endsAt`, `stockStatus`, `BundleBookDto.quantity`. The public
  bundle has an `id`, which `POST /cart/items` takes (`bundleId`): `bundle-add-to-cart` is `live` (T002).
- Pages: `/offers`, the bundle box on `/books/[slug]`; admin `/admin/bundles`.

## Customer

### User (me)

- DTOs: `MeResponse` (`GET /me`), `UpdateMeCommand`, `RequestEmailChangeCommand`, `AuthResponse`.
- Fields used (`auth`, `account`, `admin-shell`): `id`, `email`, `emailConfirmed`, `fullName`, `firstName`,
  `lastName`, `phone`, `preferredLanguage`, `memberSince`, `roles`, `permissions`, `features`.
- Pages: every private page (session), `/account`, `/account/profile`, the admin gate and nav.

### Address and shipping zone

- DTOs: `AddressDto`, `CreateAddressRequest`, `UpdateAddressRequest`, `ShippingZonePublicDto`.
- Address fields used (`addresses`): `id`, `recipientName`, `phone`, `city`, `addressLine`, `landmark`,
  `governorateName`, `shippingZoneId`, `isDefault`.
- Zone fields used: `id`, `nameAr`, `nameEn`, `shippingPrice`, `freeShippingThreshold`, `estimatedDays` (shown as is).
- Pages: `/account/addresses`, `/checkout`, order edit.

### Cart

- DTOs: `CartDto`, `CartLineDto`, `CartWarningDto`, `AddCartItemRequest`, `UpdateCartItemQuantityRequest`.
- Fields used (`cart`, `checkout`): `items`, `subtotal`; lines `itemId`, `productId`, `kind` (`Book` | `Bundle`),
  `slug`, `title`, `coverImageUrl`, `quantity`, `unitPrice`, `listUnitPrice`, `discountPercent`, `lineTotal`,
  `warnings` (`code`, `availableQuantity`).
- Not used: `itemsCount`, `totalQuantity` (the badge counts lines).
- Pages: `/cart`, the MiniCart drawer and badge in every layout, `/checkout`.

### Wishlist

- DTOs: `WishlistItemDto` (book card shape + `addedAt`), `WishlistIdsDto` (`bookIds`, at most 500, no paging).
- Rendered by the catalog `BookCard`; the hearts on cached public cards are painted from `GET /wishlist/ids`.
- Pages: `/account/wishlist`, the heart on cards and the book page.

### Checkout and order

- DTOs: `PreviewCheckoutRequest`, `CheckoutPreviewDto`, `CheckoutPreviewItemDto`, `CouponValidationDto`,
  `PaymentMethodDto`, `CreateOrderRequest`, `OrderDetailsDto`, `OrderListItemDto`, `OrderItemDto`,
  `OrderItemComponentDto`, `OrderPricingDto`, `OrderPaymentDto`, `OrderShipmentDto`, `OrderTimelineStepDto`,
  `OrderAddressDto`, `UpdateOrderRequest`, `CancelOrderRequest`, `PaymentProofForm`.
- Preview fields used (`checkout`): `items`, `subtotal`, `couponCode`, `couponDiscount`, `shippingFee`,
  `freeShippingApplied`, `total`, `zone`.
- Coupon fields used: `code`, `subtotal`, `eligibleSubtotal`, `discountAmount`, `subtotalAfterDiscount`
  (not `discountType`, `scope`).
- Order fields used (`orders`, `checkout`): `id`, `orderNumber`, `status`, `createdAt`, `expiresAt`, `items`,
  `itemsCount`, `address`, `pricing`, `payments`, `shipment`, `timeline`, `paymentMethod`, `customerNotes`, `total`,
  `canCancel`, `canEdit`, `rowVersion`. Not used: `cancelReason`.
- Order item fields used: `type`, `bookId`, `bundleId`, `title`, `quantity`, `lineTotal`, `components`
  (not `unitPrice`, `finalUnitPrice`, `discountPercent`, `isbn`).
- Payment fields used: `id`, `amount`, `status`, `submittedAt`, `rejectionReason` (not `method`). Shipment:
  `carrierName`, `trackingNumber`, `shippedAt`, `deliveredAt`, `expectedDeliveryDate` (shown in `orders`, set by
  `admin-orders` through `ShipOrderRequest` / `UpdateShipmentRequest`).
- Enums: `OrderStatus` `PendingPayment` | `PaymentReview` | `Confirmed` | `Preparing` | `Shipped` | `Delivered` |
  `Cancelled`. The status line (`admin-orders/lib/status-steps.ts`): transfer orders go `PendingPayment` →
  `PaymentReview` → `Confirmed` → `Preparing` → `Shipped` → `Delivered`; cash on delivery skips the payment steps;
  `Cancelled` is on no step. `PaymentStatus` `Pending` | `Submitted` | `Approved` | `Rejected` | `Refunded`.
  `PaymentMethod` `ManualTransfer` | `CashOnDelivery`; `TransferNumberDto` `{ channel: VodafoneCash | InstaPay,
number }`. Payment proof form: `screenshot`, `senderPhone`, `transactionReference`.
- Pages: `/checkout`, `/checkout/success/[orderId]`, `/account/orders`, `/account/orders/[id]`; admin
  `/admin/orders…`, `/admin/payments` (`AdminOrderListItemDto`, `AdminOrderDetailsDto`, `AdminPaymentListItemDto`).

### Publishing package request

- DTOs: `PackageGroupDto` (`section` + `packages`), `PackageSectionDto`, `PackageDto`, `ManuscriptTypeDto`,
  `PackageRequestForm` (multipart), `MyPackageRequestDto`, `PackageRequestAdminDto`.
- Package fields used (`publishing`): `id`, `title`, `intro`, `price`, `priceNote`, `durationText`, `badge`,
  `features`, `conditions`, `steps`, `authorBox`, `ctaText`, `order`.
- Request fields used: `id`, `package`, `manuscriptTypeId`, `workTitle`, `authorName`, `phone`, `synopsis`, `notes`,
  `status` (`New` | `Contacted` | `Accepted` | `Rejected` | `Completed`).
- Pages: `/publish`; admin `/admin/packages`, `/admin/publishing-requests`.

## Content

| Entity      | DTO                                   | Fields used                                                                           | Not used     | Pages                            |
| ----------- | ------------------------------------- | ------------------------------------------------------------------------------------- | ------------ | -------------------------------- |
| Event       | `EventListItemDto`, `EventDetailsDto` | `slug`, `title`, `summary`, `description`, `imageUrl`, `kind`, `location`, `startsAt` | `endsAt`     | `/`, `/events`, `/events/[slug]` |
| Quote       | `TodayQuoteDto`, `QuoteLinkDto`       | `text`, `speaker`, `link` (`type` Book or Author, `slug`)                             | `pageNumber` | `/`                              |
| Banner      | `PublicBannerDto`                     | `imageUrl`, `alt`, `linkUrl`, `buttonText`                                            | —            | `/` (flag `home-banners` soon)   |
| Static page | `StaticPagePublicDto`                 | `key`, `title`, `body` (sanitized HTML)                                               | —            | `/pages/[key]`                   |
| Sitemap     | `SitemapDto`                          | `books`, `authors`, `categories`, `events`, `pages`                                   | —            | `/sitemap.xml`, `/sitemap/[id]`  |

`EventKind` is `Event` | `News` in the contract.

Highlights: `HighlightsDto` (`GET /highlights`, tag `highlights`) holds `bookOfTheMonth` and `editorsPick`, each a
`HighlightDto` (`book`, `title`, `text`) or null. `home` shows the admin's book of the month only, and always draws the editorial block (the pick, else the latest news, else the frame text). Admin: `AdminHighlightsDto`, `HighlightRequest` (`bookId`,
`title`, `text`), module `admin-highlights`, page `/admin/highlights`.

## Dashboard read models

Admin screens read their own DTOs through `createAdminClient`:

| Entity              | DTOs                                                                                                                | Module                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Dashboard           | `DashboardSummaryDto`, `DashboardPeriodDto`, `SalesChartPointDto`, `TopBookDto`, `OrdersByStatusDto`                | `admin-dashboard`                  |
| Highlights          | `AdminHighlightsDto`, `HighlightRequest`                                                                            | `admin-highlights`                 |
| Order alert         | `OrderAlertDto` (`Open` / `Resolved`)                                                                               | `admin-alerts`, `admin-orders`     |
| Stock movement      | `StockMovementDto` (`type`, `quantity`, `stockAfter`, `reason`, `orderId`)                                          | `admin-stock`                      |
| Coupon              | `CouponAdminListItemDto`, `CouponAdminDetailsDto`, `CouponUsageDto`                                                 | `admin-pricing`                    |
| Reservation         | `ReservationDto` (`Active` / `Fulfilled` / `Expired` / `Cancelled`)                                                 | `admin-reservations`               |
| Book change request | `BookRequestDto`, `BookRequestDetailsDto`, `BookRequestCountsDto` (`Create`, `Details`, `Price`, `Stock`, `Status`) | `admin-book-requests`              |
| Users and staff     | `UserListItemDto`, `UserDetailsDto`, `UserStatsDto`, `PublisherStaffDto`, `StaffActivityDto`                        | `admin-users`                      |
| Permissions         | `PermissionCatalogItem`, `RolePermissionItem`, `UserPermissionsResponse`, `RolePermissionChangeDto`                 | `admin-permissions`                |
| Audit log           | `AuditLogItemDto`, `AuditLogDetailsDto`, `NotificationLogItemDto`                                                   | `admin-audit-log`                  |
| Subscriber          | `SubscriberAdminDto`, `SubscriberStatsDto`                                                                          | `admin-newsletter`                 |
| Settings            | `StoreSettingGroupDto`, `StoreSettingItemDto`, `ShippingZoneAdminDto`                                               | `admin-settings`, `admin-shipping` |
| Feature flag        | `FeatureFlagAdminDto`                                                                                               | `admin-dev`                        |
| Global search       | `AdminSearchDto`                                                                                                    | `admin-shell/search`               |

Paged lists use `PagedResultOf<T>` (`items`, `page`, `pageSize`, `totalCount`, `totalPages`, `hasNextPage`,
`hasPreviousPage`). Storefront pages ask for at most 48 (`MAX_API_PAGE_SIZE`); admin tables offer 10, 25, 50, 100
(`PAGE_SIZE_OPTIONS`).

Dashboard month figures (`DashboardSummaryDto`): `booksSold`, `newCustomers`, `previousMonthRevenueRealized`,
`revenueByPaymentMethod` (`PaymentMethodRevenue[]`, null allowed), `monthlySalesGoal` (saved through
`PUT /admin/dashboard/sales-goal`) are read by `admin-dashboard`. `pendingBookRequests` is not read; `openAlerts`
(the older list) is still read by `admin-dashboard` and `admin-orders`.

## Contract gaps

- Not in the committed `openapi.json`: stores (where to find), abandoned carts, team picks (home section), a public
  bundle `id`.
- Added at the T039 sync (2026-12-17) and used: `openStockAlertsCount` on `BookAdminListItemDto` (T047).
- Added at `c023ee3` (2026-12-17) and used: `GET /stock-alerts/ids`, `POST`/`DELETE /books/{bookId}/stock-alert` (T044),
  `GET /me/books` with `MyBookDto` (T045), `POST /cart-reminders/unsubscribe` (T046).
- Added at `a693eae` and now used: `ratingDistribution`, `discountEndsAt`, `HighlightsDto`, `BookQuoteDto`, the
  dashboard month figures, `expectedDeliveryDate`.
- In the contract, not used yet: `AdminOrderCountsDto` (`/admin/orders/counts`), `CartDto.itemsCount` and
  `totalQuantity`, `DashboardSummaryDto.pendingBookRequests`,
  `AuthorDetailsDto.socialLinks`, `EventListItemDto.endsAt`, `TodayQuoteDto.pageNumber`, `BundleDto.endsAt`.
- Backend request (2026-12-16): the book validator accepts only a 10 or 13 character ISBN; the owner wants 9 to 14.
- `GET /settings/public` (`PublicStoreSettings`) and `POST /reservations` are in the contract and not called.
