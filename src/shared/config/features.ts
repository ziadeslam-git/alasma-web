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
  'review-distribution': 'soon', // Star bars under the average: the API sends no count per star.
  'review-helpful': 'soon', // Helpful vote beneath a review.
  'reviews-section': 'live', // Reviews on the book page: GET /books/{slug}/reviews and POST /books/{id}/reviews (Task 92).
  'review-sort': 'soon', // Sort control above the reviews: the API only returns the newest first.
  'review-title': 'soon', // Title field of the review form: the API has no title.
  'wishlist-heart': 'live', // Wishlist heart on cards and the book page, the header/app-bar link and /account/wishlist: GET/PUT/DELETE /wishlist (Task 91).
  'reservations-notify-me': 'soon', // Notify-me action for unavailable books.
  'compare-books': 'soon', // Compare action in catalog and product designs.
  'wishlist-clear': 'soon', // Clear-all action on the wishlist page: the API has no bulk delete.
  'wishlist-add-available': 'soon', // Add-available-to-cart action on the wishlist page: no bulk endpoint.
  'banner-button-text': 'soon', // Button-text field of the banner form: the banners API has no such field.
  'quick-view': 'hidden', // Quick-view modal action on book cards (not planned).

  // Account and discovery
  'notifications-center': 'hidden', // V2: no notifications API (Task 41). The header bell, the account entry and the page are not shown.
  'language-switch-en': 'soon', // English language switch in the header design.
  'sort-popular': 'soon', // Popular sort option in the catalog design.
  'sort-best-selling': 'soon', // Best-selling sort option in the catalog design.
  'sort-top-rated': 'soon', // Top-rated sort option in the catalog design.
  'filter-language': 'soon', // Language filter in the catalog design.
  'filter-cover-type': 'soon', // Cover-type filter in the catalog design.
  'filter-rating': 'soon', // Rating filter in the catalog design.
  'filter-facet-counts': 'soon', // Facet counts beside catalog filters.
  'search-tab-authors': 'soon', // Authors tab in search results.
  'search-tab-events': 'soon', // Events tab in search results.

  // Home page sections (home-banners and home-quotes are not rendered by the home page any more: not in the design)
  'home-banners': 'soon', // Promotional banner area on the home design.
  'home-quotes': 'soon', // Quote section on the home design.
  'home-events': 'live', // Events navigation link and the /events pages (Task 47).
  'catalog-library': 'live', // Al-Asma library page and header link: GET /books?scope=library.
  'events-news-filter': 'soon', // The events/news tabs: the API has no news and no event type.
  'event-book-link': 'soon', // «Order the book» on an event: the API links no book to an event.
  'home-event-card': 'live', // Upcoming event card in the home hero: GET /events?when=upcoming (Task 93).
  'event-register': 'soon', // Register action on the event card: the API has no registration endpoint.
  'home-newsletter': 'live', // Footer newsletter form: POST /newsletter/subscribe (Task 93).
  'home-editor-pick': 'soon', // Editor pick on the home design.
  'home-team-picks': 'soon', // Team picks on the home design.
  'home-book-of-month': 'soon', // Book of the month on the home design.
  'home-most-popular': 'live', // Most popular band on the home page, the header link and /bestsellers: GET /books/best-sellers (Task 95).
  'bestsellers-period': 'soon', // Week / month / all-time tabs on the best sellers page: the API has one 90-day ranking.
  'pay-online-gateway': 'soon', // Online payment option in checkout.
  'public-coupons-list': 'soon', // Public coupons listing in offers.
  'save-for-later': 'soon', // Save-for-later action in the cart design.
  'offers-countdown': 'soon', // Offers countdown design element.
  'bundle-add-to-cart': 'soon', // Add-bundle button: the public bundle has no id, so POST /cart/items cannot name it.
  'offers-bundles': 'live', // Offers page, header link and bundles: GET /bundles (Task 95).
  'cart-page': 'live', // Cart entry points in the header and mobile app bar.
  'email-change': 'soon', // Change email: the confirmation link has no page yet (POST /auth/confirm-email-change), so it stays soon.
  'profile-edit': 'live', // Profile page: PUT /me, change email, change password, sign out everywhere (Task 88).
  'reading-goal': 'hidden', // V2: no goal or progress API (Task 41). The account sidebar card is not shown.
  'authors-search': 'soon', // Author search field on the authors list: GET /authors has no search parameter.
  'author-books-count': 'soon', // "N books in the store" on the author page: the author API sends no books total.
  'my-books': 'hidden', // V2: no purchased-books library API (Task 41). The account sidebar entry is not shown.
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
  'where-to-find': 'soon', // "Where to find the books" entry of the mobile menu: no page yet.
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
