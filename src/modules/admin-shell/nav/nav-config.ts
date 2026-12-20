import messages from '@/i18n/messages/ar.json';
import {
  ADMIN_FLAGS,
  ADMIN_PERMISSIONS,
  ROLES,
  type AdminFlag,
} from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import type { IconName } from '@/shared/icons/icon-registry';

import type { PermissionRequirement } from '../permissions';

export type NavGroupId = keyof typeof messages.admin.nav.groups;
export type NavItemKey = keyof typeof messages.admin.nav.items;

export type NavItem = {
  href: string;
  labelKey: NavItemKey;
  group: NavGroupId;
  // Missing only for the developer item, which is decided by the role alone.
  permission?: PermissionRequirement;
  // The backend flag that switches the section on. A switched-off flag hides the item from an Admin and shows it
  // faded with the soon badge to the owner.
  flag?: AdminFlag;
  // Only this role sees the item (the owner role SuperAdmin does not).
  role?: string;
};

export type NavGroup = { id: NavGroupId; icon: IconName };

// The eight groups of the design (admin top pills and the phone sheet), in that order.
export const NAV_GROUPS: readonly NavGroup[] = [
  { id: 'overview', icon: 'dash' },
  { id: 'books', icon: 'book' },
  { id: 'orders', icon: 'list' },
  { id: 'offers', icon: 'tag' },
  { id: 'people', icon: 'users' },
  { id: 'content', icon: 'grid' },
  { id: 'packages', icon: 'package' },
  { id: 'settings', icon: 'settings' },
];

// The slim icon rail shows six of them, in this order (the design's rail).
export const RAIL_GROUP_IDS: readonly NavGroupId[] = [
  'overview',
  'orders',
  'books',
  'people',
  'content',
  'settings',
];

const adminRoute = (segment: string) => `${routes.admin}/${segment}`;

// The full menu page (AdmMore). It is the menu itself, not one of its entries, so it is not in NAV_ITEMS or
// BUILT_ADMIN_ROUTES (built-routes.test.ts keeps that set to nav items).
export const ADMIN_MENU_ROUTE = adminRoute('menu');
const p = ADMIN_PERMISSIONS;
const f = ADMIN_FLAGS;

// Not listed on purpose: customer carts and stores have no endpoint yet (the global search is a top-bar sheet).
export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: routes.admin,
    labelKey: 'dashboard',
    group: 'overview',
    permission: p.dashboardView,
    flag: f.reportsDashboard,
  },
  { href: adminRoute('orders'), labelKey: 'orders', group: 'orders', permission: p.ordersView },
  {
    href: adminRoute('payments'),
    labelKey: 'payments',
    group: 'orders',
    permission: p.ordersView,
  },
  {
    href: adminRoute('orders/prints'),
    labelKey: 'prints',
    group: 'orders',
    permission: p.ordersView,
  },
  {
    href: adminRoute('alerts'),
    labelKey: 'alerts',
    group: 'settings',
    permission: p.alertsView,
    flag: f.ordersAlerts,
  },

  {
    href: adminRoute('books'),
    labelKey: 'books',
    group: 'books',
    permission: { anyOf: [p.booksEdit, p.booksSubmitRequests] },
  },
  {
    href: adminRoute('stock'),
    labelKey: 'inventory',
    group: 'books',
    permission: p.booksManageStock,
  },
  {
    href: adminRoute('book-requests'),
    labelKey: 'bookRequests',
    group: 'books',
    permission: { anyOf: [p.rolesManage, p.booksSubmitRequests] },
  },
  {
    href: adminRoute('authors'),
    labelKey: 'authors',
    group: 'people',
    permission: p.authorsManage,
  },
  {
    href: adminRoute('categories'),
    labelKey: 'categories',
    group: 'books',
    permission: p.categoriesManage,
  },
  {
    href: adminRoute('publishers'),
    labelKey: 'publishers',
    group: 'people',
    permission: p.publishersManage,
  },
  {
    href: adminRoute('discounts'),
    labelKey: 'discounts',
    group: 'offers',
    permission: p.booksEditPrice,
  },
  // No flag on purpose: Marketing.Coupons gates only the customer side. The admin manages coupons regardless.
  {
    href: adminRoute('coupons'),
    labelKey: 'coupons',
    group: 'offers',
    permission: p.couponsManage,
  },
  {
    href: adminRoute('bundles'),
    labelKey: 'offers',
    group: 'offers',
    permission: p.bundlesManage,
    flag: f.catalogBundles,
  },
  {
    href: adminRoute('shipping/zones'),
    labelKey: 'shipping',
    group: 'settings',
    permission: p.shippingManage,
  },

  {
    href: adminRoute('pages'),
    labelKey: 'pages',
    group: 'content',
    // No flag on purpose: Cms.StaticPages only switches the public pages. The admin edits them regardless.
    permission: p.pagesManage,
  },
  {
    href: adminRoute('home-sections'),
    labelKey: 'homeSections',
    group: 'content',
    permission: p.contentManage,
  },
  {
    href: adminRoute('stores'),
    labelKey: 'stores',
    group: 'content',
    permission: p.contentManage,
  },
  {
    href: adminRoute('banners'),
    labelKey: 'banners',
    group: 'content',
    permission: p.contentManage,
    flag: f.marketingBanners,
  },
  {
    href: adminRoute('highlights'),
    labelKey: 'highlights',
    group: 'content',
    permission: p.contentManage,
  },
  {
    href: adminRoute('quotes'),
    labelKey: 'quotes',
    group: 'books',
    permission: p.contentManage,
    flag: f.marketingQuotes,
  },
  {
    href: adminRoute('events'),
    labelKey: 'events',
    group: 'content',
    permission: p.contentManage,
    flag: f.marketingEvents,
  },
  {
    href: adminRoute('reviews'),
    labelKey: 'reviews',
    group: 'books',
    permission: p.reviewsModerate,
    flag: f.catalogReviews,
  },
  {
    href: adminRoute('reservations'),
    labelKey: 'reservations',
    group: 'orders',
    permission: p.reservationsManage,
    flag: f.catalogReservations,
  },
  {
    href: adminRoute('carts'),
    labelKey: 'carts',
    group: 'orders',
    permission: p.cartsView,
  },
  {
    href: adminRoute('newsletter'),
    labelKey: 'newsletter',
    group: 'content',
    permission: p.subscribersView,
    flag: f.marketingNewsletter,
  },

  {
    href: adminRoute('packages'),
    labelKey: 'packages',
    group: 'packages',
    permission: p.packagesManage,
    flag: f.publishingPackages,
  },
  {
    href: adminRoute('publishing-requests'),
    labelKey: 'publishingRequests',
    group: 'packages',
    permission: p.packageRequestsManage,
    flag: f.publishingManuscriptRequests,
  },

  {
    href: adminRoute('users'),
    labelKey: 'users',
    group: 'people',
    permission: p.usersView,
  },
  {
    href: adminRoute('team'),
    labelKey: 'team',
    group: 'people',
    permission: p.usersView,
  },
  {
    href: adminRoute('permissions'),
    labelKey: 'permissions',
    group: 'settings',
    permission: p.rolesManage,
  },
  {
    href: adminRoute('audit-log'),
    labelKey: 'auditLog',
    group: 'settings',
    permission: p.auditView,
  },
  {
    href: adminRoute('reports'),
    labelKey: 'reports',
    group: 'settings',
    permission: p.reportsView,
  },
  {
    href: adminRoute('settings'),
    labelKey: 'settings',
    group: 'settings',
    permission: p.settingsManage,
  },

  { href: adminRoute('dev'), labelKey: 'dev', group: 'settings', role: ROLES.developer },
];

export type SheetItemKey = keyof typeof messages.admin.nav.sheetItems;

// One line of the phone sheet, exactly as the design lists it. `page` is the real nav item that decides the
// permission, the flag and the target; `soon` marks a design page that has no screen of its own yet (it stays inert
// even when its parent page is built). `href` points a line at its own screen under that page, and `permission` is the
// extra one that screen checks.
export type SheetItem = {
  key: SheetItemKey;
  page: NavItemKey;
  soon?: boolean;
  href?: string;
  permission?: PermissionRequirement;
};
export type SheetGroup = { id: NavGroupId; items: readonly SheetItem[] };

// The sheet lists of the design (.am__sheet), same groups, labels and order.
export const SHEET_GROUPS: readonly SheetGroup[] = [
  { id: 'overview', items: [{ key: 'overview', page: 'dashboard' }] },
  {
    id: 'books',
    items: [
      { key: 'allBooks', page: 'books' },
      {
        key: 'editBook',
        page: 'books',
        href: adminRoute('books/new'),
        permission: { anyOf: [p.booksCreate, p.booksSubmitRequests] },
      },
      { key: 'categories', page: 'categories' },
      { key: 'inventory', page: 'inventory' },
      { key: 'quotes', page: 'quotes' },
      { key: 'reviews', page: 'reviews' },
    ],
  },
  {
    id: 'orders',
    items: [
      { key: 'allOrders', page: 'orders' },
      // The order details open from the eye icon of a row (a floating sheet over the list), so they have no menu line.
      { key: 'paymentReview', page: 'payments' },
      { key: 'shipping', page: 'shipping' },
      { key: 'abandonedCarts', page: 'carts' },
      { key: 'reservations', page: 'reservations' },
      { key: 'printedReports', page: 'prints' },
    ],
  },
  {
    id: 'offers',
    items: [
      { key: 'discounts', page: 'discounts' },
      { key: 'coupons', page: 'coupons' },
      { key: 'bundles', page: 'offers' },
    ],
  },
  {
    id: 'people',
    items: [
      { key: 'customers', page: 'users' },
      { key: 'team', page: 'team' },
      { key: 'authors', page: 'authors' },
      { key: 'authorPage', page: 'authors', href: adminRoute('authors/new') },
      // No frame draws publishers; without this line the phone menu has no way to reach them.
      { key: 'publishers', page: 'publishers' },
    ],
  },
  {
    id: 'content',
    items: [
      { key: 'homeSections', page: 'homeSections' },
      { key: 'highlights', page: 'highlights' },
      { key: 'banners', page: 'banners' },
      { key: 'events', page: 'events' },
      { key: 'whereToFind', page: 'stores' },
      { key: 'policies', page: 'pages' },
      { key: 'newsletter', page: 'newsletter' },
    ],
  },
  {
    id: 'packages',
    items: [
      { key: 'packages', page: 'packages' },
      { key: 'publishingRequests', page: 'publishingRequests' },
    ],
  },
  {
    id: 'settings',
    items: [
      { key: 'storeSettings', page: 'settings' },
      { key: 'shippingRates', page: 'shipping' },
      // The payment tab of the settings screen.
      { key: 'paymentMethods', page: 'settings', href: `${adminRoute('settings')}?tab=Payment` },
      { key: 'adminPermissions', page: 'permissions' },
      { key: 'alerts', page: 'alerts' },
      { key: 'auditLog', page: 'auditLog' },
      { key: 'devPanel', page: 'dev' },
    ],
  },
];

// Pages that exist today. A menu entry whose page is not built yet is shown inert with the soon hint, never as a link
// to a page that does not exist. Add the route here in the task that builds the page.
export const BUILT_ADMIN_ROUTES: ReadonlySet<string> = new Set([
  routes.admin,
  adminRoute('orders'),
  adminRoute('payments'),
  adminRoute('orders/prints'),
  adminRoute('carts'),
  adminRoute('books'),
  adminRoute('stock'),
  adminRoute('categories'),
  adminRoute('publishers'),
  adminRoute('authors'),
  adminRoute('discounts'),
  adminRoute('coupons'),
  adminRoute('bundles'),
  adminRoute('shipping/zones'),
  adminRoute('permissions'),
  adminRoute('alerts'),
  adminRoute('dev'),
  adminRoute('settings'),
  adminRoute('pages'),
  adminRoute('reports'),
  adminRoute('reviews'),
  adminRoute('reservations'),
  adminRoute('quotes'),
  adminRoute('highlights'),
  adminRoute('events'),
  adminRoute('banners'),
  adminRoute('home-sections'),
  adminRoute('stores'),
  adminRoute('newsletter'),
  adminRoute('users'),
  adminRoute('team'),
  adminRoute('packages'),
  adminRoute('publishing-requests'),
  adminRoute('book-requests'),
  adminRoute('audit-log'),
]);

// True for a route that has a screen today (a dashboard card never links to a page that is not built yet).
export function isBuiltAdminRoute(path: string): boolean {
  return BUILT_ADMIN_ROUTES.has(path);
}
