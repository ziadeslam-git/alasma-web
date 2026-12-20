export type FeatureState = 'live' | 'soon' | 'hidden';

// Backend flags will later combine with this local registry: a feature is usable only when it is locally live and any
// matching backend /feature-flags entry is enabled. This file deliberately performs no fetching.
export const features = {
  // Product details
  'ebook-format': 'soon', // Format selector on the product detail design.
  'book-format-prices': 'soon', // Format-specific prices on the product detail design.
  'book-sample-pdf': 'soon', // Sample PDF action on the product detail design.
  'book-report-error': 'soon', // Report-error action on the product detail design.
  'book-short-link': 'soon', // Short-link action on the product detail design.
  'review-distribution': 'live', // Star bars under the average: ratingDistribution of GET /books/{slug}/reviews.
  'review-helpful': 'soon', // Helpful vote beneath a review.
  'reviews-section': 'live', // Reviews on the book page: GET /books/{slug}/reviews and POST /books/{id}/reviews (Task 92).
  'review-sort': 'soon', // Sort control above the reviews: the API only returns the newest first.
  'wishlist-heart': 'live', // Wishlist heart on cards and the book page, the header/app-bar link and /account/wishlist: GET/PUT/DELETE /wishlist (Task 91).
  'stock-alerts': 'live', // «أبلغني» on out-of-stock books: POST/DELETE /books/{id}/stock-alert, GET /stock-alerts/ids (T044).
  'book-reservation-request': 'live', // «احجز الآن» on out-of-stock books: POST /books/{id}/reservation-requests, backend flag Catalog.BookRequests.
  'compare-books': 'soon', // Compare action in catalog and product designs.
  'wishlist-clear': 'live', // Clear-all action on the wishlist page (T050: DELETE /wishlist).
  'wishlist-add-available': 'live', // Add-available-to-cart action on the wishlist page (T050).
  'quick-view': 'hidden', // Quick-view modal action on book cards (not planned).

  // Account and discovery
  'notifications-center': 'hidden', // V2: no notifications API (Task 41). The header bell, the account entry and the page are not shown.
  'language-switch-en': 'soon', // English language switch in the header design.
  'sort-popular': 'live', // «الأكثر رواجاً» = GET /books?sort=bestseller (T055).
  'sort-top-rated': 'soon', // Top-rated sort option in the catalog design.
  'filter-cover-type': 'soon', // Cover-type filter in the catalog design.
  'filter-rating': 'soon', // Rating filter in the catalog design.
  'filter-facet-counts': 'soon', // Facet counts beside catalog filters.
  'search-tab-authors': 'soon', // Authors tab in search results.
  'search-tab-events': 'soon', // Events tab in search results.

  // Home page sections (banners and the quote of the day have no frame yet)
  'news-banners': 'live', // GET /banners under the tabs of the news page (T056, owner approved the proposal).
  'home-banners': 'soon', // Wired to GET /banners; hidden until the home has a design for it (owner decision).
  'home-quotes': 'live', // GET /quotes/today: the home section and its header link (owner decision).
  'home-events': 'live', // Events navigation link and the /events pages (Task 47).
  'catalog-library': 'live', // Al-Asma library page and header link: GET /books?scope=library.
  'events-news-filter': 'live', // The events/news tabs: EventListItemDto.kind.
  'event-book-link': 'soon', // «Order the book» on an event: the API links no book to an event.
  'home-event-card': 'live', // Upcoming event card in the home hero: GET /events?when=upcoming (Task 93).
  'event-register': 'soon', // Register action on the event card: the API has no registration endpoint.
  'home-newsletter': 'live', // Footer newsletter form: POST /newsletter/subscribe (Task 93).
  'home-editor-pick': 'live', // The owner's pick (GET /highlights); hidden when none is chosen.
  'home-team-picks': 'live', // The owner's team picks (PUT /admin/highlights/team-picks), drawn on the home.
  'home-recommendations': 'live', // «مقترحة لك» for a signed-in customer: GET /me/recommendations.
  'home-book-of-month': 'live', // The admin's pick (GET /highlights).
  'home-most-popular': 'live', // Most popular band on the home page, the header link and /bestsellers: GET /books/best-sellers (Task 95).
  'bestsellers-period': 'soon', // Week / month / all-time tabs on the best sellers page: the API has one 90-day ranking.
  'pay-online-gateway': 'soon', // Online payment option in checkout.
  'public-coupons-list': 'soon', // Public coupons listing in offers.
  'save-for-later': 'soon', // Save-for-later action in the cart design.
  'offers-countdown': 'soon', // Offers countdown design element.
  'bundle-add-to-cart': 'live', // Add-bundle button: POST /cart/items with the public bundle id (T002).
  'offers-bundles': 'live', // Offers page, header link and bundles: GET /bundles (Task 95).
  'cart-page': 'live', // Cart entry points in the header and mobile app bar.
  'email-change': 'live', // Change email: POST /me/email, confirmed on /confirm-email-change.
  'profile-edit': 'live', // Profile page: PUT /me, change email, change password, sign out everywhere (Task 88).
  'reading-goal': 'hidden', // V2: no goal or progress API (Task 41). The account sidebar card is not shown.
  'authors-search': 'soon', // Author search field on the authors list: GET /authors has no search parameter.
  'my-books': 'live', // «كتبي»: GET /me/books and /account/my-books (T045).
  'profile-extra-fields': 'soon', // First/last name, birth date and language on the profile: GET/PUT /me has only fullName.
  'reading-preferences': 'soon', // Reading-preferences switches on the profile: no preferences API.
  'account-delete': 'soon', // Delete-account action on the profile: no delete-account endpoint.
  'orders-stats': 'soon', // Awaiting / shipping / delivered stat cards on the orders list: the API sends no per-status counts.
  'order-invoice': 'live', // Printable invoice of a confirmed order: GET /orders/{id}/invoice (Task 90).
  'payment-proof': 'live', // Transfer receipt upload: POST /orders/{id}/payment-proof (Task 89).
  'payment-receipt': 'live', // Printable receipt of an approved payment: GET /orders/{id}/payments/{paymentId}/receipt (Task 89).
  'checkout-flow': 'live', // Checkout flow after the cart.
  'buy-now': 'live', // Buy-now on the product page: adds the chosen quantity to the cart and opens checkout (Task 64).
  'account-area': 'live', // Customer account entry points.
  'publish-packages': 'live', // Publishing packages page, navigation entries and /publish: GET /packages (Task 94).
  'manuscript-request': 'live', // Manuscript request form: POST /package-requests (Task 94).
  'resend-confirmation': 'live', // Resend confirmation email: POST /auth/resend-confirmation (Task 88).

  // Delivered catalog and authentication
  'catalog-search': 'live', // Catalog search field and results.
  'catalog-filters-basic': 'live', // Basic catalog filters.
  'catalog-sort-basic': 'live', // Basic catalog sorting.
  'catalog-authors': 'live', // Author pages.
  'catalog-categories': 'live', // Category detail pages.
  'catalog-categories-index': 'live', // Category index.
  'static-pages': 'live', // Static information pages.
  'where-to-find': 'live', // /where-to-find and its header entry: GET /stores (T057).
  'auth-login': 'live', // Login page.
  'auth-register': 'live', // Registration page.
  'auth-password-reset': 'live', // Password reset flow.
  'auth-email-confirm': 'live', // Email confirmation flow.
} as const satisfies Record<string, FeatureState>;

export type FeatureKey = keyof typeof features;

export function getFeatureState(key: FeatureKey): FeatureState {
  return features[key];
}

export function isLive(key: FeatureKey) {
  return getFeatureState(key) === 'live';
}
