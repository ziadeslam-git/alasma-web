import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and every admin list are answered by the test. `features` stays empty on purpose:
// the built pages must be live links without any flag.
const HINT_COOKIE = 'alasma_has_session';
const COMPACT_MAX_WIDTH = 1100;
const nav = messages.admin.nav;
const PERMISSIONS = [
  'Authors.Manage',
  'Books.Edit',
  'Books.EditPrice',
  'Books.ManageStock',
  'Categories.Manage',
  'Coupons.Manage',
  'Pages.Manage',
  'Publishers.Manage',
  'Settings.Manage',
  'Shipping.Manage',
];

// The pages the sheet lists as links; publishers has no sheet line (it is a pill of the people sub-nav).
const SHEET_PAGES = [
  '/admin/categories',
  '/admin/stock',
  '/admin/discounts',
  '/admin/coupons',
  '/admin/authors',
  '/admin/shipping/zones',
  '/admin/settings',
  '/admin/pages',
] as const;

const EMPTY_PAGE = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [],
  page: 1,
  pageSize: 25,
  totalCount: 0,
  totalPages: 1,
};

async function signIn(page: Page) {
  await page
    .context()
    .addCookies([{ name: HINT_COOKIE, value: '1', url: 'http://localhost:3100' }]);
  await page.route('**/api/v1/admin/**', (route) => route.fulfill({ json: EMPTY_PAGE }));
  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill({
      json: {
        accessToken: 'e2e-access-token',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        user: {},
      },
    }),
  );
  await page.route('**/api/v1/me', (route) =>
    route.fulfill({
      json: {
        email: 'admin@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test Admin',
        id: 1,
        permissions: PERMISSIONS,
        phone: null,
        preferredLanguage: 'ar',
        roles: ['SuperAdmin'],
      },
    }),
  );
}

const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) <= COMPACT_MAX_WIDTH;

async function expectPageOpened(page: Page, path: string) {
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator('[data-admin-state="not-found"]')).toHaveCount(0);
}

test.describe('admin menu: built pages are live links', () => {
  test('every built page opens from the sheet and not on the soon state', async ({ page }) => {
    test.skip(!isCompact(page), 'the sheet lists every page; the wide layout shows group pills');
    await signIn(page);

    for (const path of SHEET_PAGES) {
      await page.goto('/admin');
      await page.getByRole('button', { name: messages.admin.shell.openMenu }).click();

      const sheet = page.getByRole('dialog', { name: messages.admin.shell.sheet });
      const group = sheet.locator('details').filter({ has: page.locator(`a[href="${path}"]`) });

      await group.locator('summary').click();
      await group.locator(`a[href="${path}"]`).click();
      await expectPageOpened(page, path);
    }
  });

  test('the group pills open their first built page', async ({ page }) => {
    test.skip(isCompact(page), 'the pills are the wide layout');
    await signIn(page);

    const targets = [
      { group: nav.groups.books, path: '/admin/books' },
      { group: nav.groups.offers, path: '/admin/discounts' },
      { group: nav.groups.people, path: '/admin/authors' },
    ];

    for (const { group, path } of targets) {
      await page.goto('/admin');
      await page
        .getByRole('navigation', { name: nav.label })
        .getByRole('link', { name: group })
        .click();
      await expectPageOpened(page, path);
    }
  });
});
