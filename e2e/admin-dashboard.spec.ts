import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the dashboard endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.dashboard;
const BASE = '**/api/v1/admin/dashboard';
const FLAG = 'Reports.Dashboard';
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const SUMMARY = {
  generatedAt: '2026-12-01T10:30:00Z',
  lowStockBooks: 9,
  month: { orders: 120, revenueExpected: 8000, revenueRealized: 45000 },
  newPackageRequests: 4,
  openAlertsCount: 2,
  pendingPaymentReviews: 3,
  today: { orders: 7, revenueExpected: 300, revenueRealized: 1250 },
};
const SALES = [
  { bucket: '2026-11-30', orders: 2, revenueRealized: 400 },
  { bucket: '2026-12-01', orders: 5, revenueRealized: 800 },
];
const STATUSES = [
  { count: 4, status: 'PendingPayment' },
  { count: 3, status: 'Delivered' },
];
const TOP = [{ bookId: 11, quantity: 30, revenue: 1500, title: 'First book' }];
const ORDERS = {
  items: [
    {
      createdAt: '2026-12-01T09:00:00Z',
      expiresAt: null,
      governorate: 'Cairo',
      itemsCount: 3,
      orderId: '11111111-1111-4111-8111-111111111111',
      orderNumber: 'ORD-10482',
      paymentMethod: 'CashOnDelivery',
      phone: '01000000000',
      recipientName: 'Sara Ali',
      status: 'Delivered',
      total: 320,
    },
  ],
  page: 1,
  pageSize: 5,
  totalCount: 1,
};
const LOW_STOCK = {
  items: [{ id: 5, stockQuantity: 4, title: 'Shadow tales' }],
  page: 1,
  pageSize: 2,
  totalCount: 1,
};

async function signIn(page: Page, permissions: string[], features: string[]) {
  await page
    .context()
    .addCookies([{ name: HINT_COOKIE, value: '1', url: 'http://localhost:3100' }]);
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
        features: features.map((key) => ({ isEnabled: true, key })),
        fullName: 'Test Admin',
        id: 1,
        permissions,
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
}

async function serve(page: Page, counter: { summary: number }) {
  await page.route(`${BASE}/summary`, (route) => {
    counter.summary += 1;

    return route.fulfill({ json: SUMMARY });
  });
  await page.route(`${BASE}/sales-chart*`, (route) => route.fulfill({ json: SALES }));
  await page.route(`${BASE}/orders-by-status*`, (route) => route.fulfill({ json: STATUSES }));
  await page.route(`${BASE}/top-books*`, (route) => route.fulfill({ json: TOP }));
  await page.route('**/api/v1/admin/orders?*', (route) => route.fulfill({ json: ORDERS }));
  await page.route('**/api/v1/admin/books?*', (route) => route.fulfill({ json: LOW_STOCK }));
}

test.describe('admin dashboard', () => {
  test('shows the cards, keeps the range in the URL and refreshes by hand only', async ({
    page,
  }) => {
    const counter = { summary: 0 };
    await signIn(page, ['Dashboard.View', 'Payments.Review', 'Orders.View', 'Books.Edit'], [FLAG]);
    await serve(page, counter);

    await page.goto('/admin');

    await expect(page.getByRole('region', { name: copy.periods.today })).toBeVisible();
    await expect(page.getByRole('region', { name: copy.balance.title })).toBeVisible();
    await expect(page.getByRole('link', { name: 'ORD-10482' })).toBeVisible();
    await expect(page.getByText('Shadow tales')).toBeVisible();
    expect(counter.summary).toBe(1);

    await page.getByRole('button', { name: copy.ranges['90d'] }).click();
    await expect(page).toHaveURL(/range=90d/);

    await page.getByRole('button', { name: copy.refresh }).click();
    await expect.poll(() => counter.summary).toBe(2);
  });

  test('shows one card as failed while the others stay', async ({ page }) => {
    const counter = { summary: 0 };
    await signIn(page, ['Dashboard.View'], [FLAG]);
    await serve(page, counter);
    await page.route(`${BASE}/top-books*`, (route) =>
      route.fulfill({ json: { code: 'server_error' }, status: 500 }),
    );

    await page.goto('/admin');

    await expect(page.getByRole('region', { name: copy.periods.today })).toBeVisible();
    await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
  });

  test('gives an Admin without Dashboard.View the order shortcuts', async ({ page }) => {
    await signIn(page, ['Orders.View'], []);

    await page.goto('/admin');

    await expect(
      page.getByRole('heading', { level: 1, name: messages.admin.shell.landingTitle }),
    ).toBeVisible();
    await expect(page.locator('main a[href="/admin/orders"]').first()).toBeVisible();
    await expect(page.getByRole('region', { name: copy.periods.today })).toHaveCount(0);
  });

  test('does not overflow sideways on a phone', async ({ page }) => {
    const counter = { summary: 0 };
    await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
    await signIn(page, ['Dashboard.View', 'Payments.Review', 'Orders.View', 'Books.Edit'], [FLAG]);
    await serve(page, counter);

    await page.goto('/admin');
    await expect(page.getByRole('link', { name: 'ORD-10482' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
