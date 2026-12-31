const encodeSegment = (segment: string) => encodeURIComponent(segment);

export const routes = {
  home: '/',
  books: '/books',
  authors: '/authors',
  categories: '/categories',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  confirmEmail: '/confirm-email',
  confirmEmailChange: '/confirm-email-change',
  cart: '/cart',
  account: '/account',
  accountProfile: '/account/profile',
  accountAddresses: '/account/addresses',
  accountOrders: '/account/orders',
  accountWishlist: '/account/wishlist',
  accountMyBooks: '/account/my-books',
  checkout: '/checkout',
  publish: '/publish',
  bestsellers: '/bestsellers',
  offers: '/offers',
  whereToFind: '/where-to-find',
  events: '/events',
  library: '/library',
  admin: '/admin',
} as const;

export const bookRoute = (slug: string) => `${routes.books}/${encodeSegment(slug)}`;
export const authorRoute = (slug: string) => `${routes.authors}/${encodeSegment(slug)}`;
export const categoryRoute = (slug: string) => `${routes.categories}/${encodeSegment(slug)}`;
export const staticPageRoute = (key: string) => `/pages/${encodeSegment(key)}`;
// The quote of the day is a section of the home page, not a page of its own.
export const HOME_QUOTE_ANCHOR = 'home-quote-heading';
export const homeQuoteRoute = `${routes.home}#${HOME_QUOTE_ANCHOR}`;
export const eventRoute = (slug: string) => `${routes.events}/${encodeSegment(slug)}`;
export const orderRoute = (id: string) => `${routes.accountOrders}/${encodeSegment(id)}`;
// Opens one customer's details over the users list. Only the numeric id goes in the URL, never a name or an email.
export const ADMIN_USER_PARAM = 'user';
export const adminTeamMemberRoute = (id: number) => `${routes.admin}/team/${id}`;
export const adminUserRoute = (id: number) => `${routes.admin}/users?${ADMIN_USER_PARAM}=${id}`;
// The coupon applied in the cart travels to checkout in the link.
export const CHECKOUT_COUPON_PARAM = 'coupon';
export const checkoutRoute = (couponCode?: string) =>
  couponCode
    ? `${routes.checkout}?${new URLSearchParams({ [CHECKOUT_COUPON_PARAM]: couponCode }).toString()}`
    : routes.checkout;
export const checkoutSuccessRoute = (id: string) =>
  `${routes.checkout}/success/${encodeSegment(id)}`;
