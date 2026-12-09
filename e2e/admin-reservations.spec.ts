import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the reservations and the book list are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.reservationsPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const RESERVATION = {
  authorNames: ['منى سالم'],
  bookId: 9,
  bookTitle: 'ظلال الحكاية',
  createdAt: '2026-10-01T10:00:00Z',
  customerEmail: 'ahmed@example.test',
  customerId: 3,
  customerName: 'أحمد علي',
  expiresAt: '2026-10-04T10:00:00Z',
  id: 7,
  quantity: 2,
  status: 'Active',
};

const BOOK = {
  coverImageUrl: null,
  createdAt: '2026-10-01T10:00:00Z',
  discountPercent: 0,
  id: 9,
  internalCode: 'B-9',
  isDeleted: false,
  isFeatured: false,
  isNew: false,
  isbn: null,
  lowStockThreshold: 3,
  price: 150,
  slug: 'b9',
  status: 'Published',
  stockQuantity: 10,
  title: 'ظلال الحكاية',
};

const paged = (items: unknown[]) => ({
  hasNextPage: false,
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
  totalPages: 1,
});

async function signIn(page: Page) {
  await page
    .context()
    .addCookies([{ name: HINT_COOKIE, value: '1', url: 'http://localhost:3100' }]);
  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill({
      json: {
        accessToken: 'test-token',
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
        features: [{ isEnabled: true, key: 'Catalog.Reservations' }],
        fullName: 'Test Admin',
        id: 1,
        permissions: ['Reservations.Manage'],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
}

async function serveApi(page: Page, calls: string[]) {
  await page.route('**/api/v1/admin/books**', (route) => route.fulfill({ json: paged([BOOK]) }));
  await page.route('**/api/v1/admin/reservations**', (route) => {
    const request = route.request();

    if (request.method() === 'GET') return route.fulfill({ json: paged([RESERVATION]) });

    calls.push(
      `${request.method()} ${new URL(request.url()).pathname} ${request.postData() ?? ''}`,
    );

    return route.fulfill({ json: RESERVATION, status: 200 });
  });
}

test('lists the reservations and creates one', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/reservations');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('ahmed@example.test').first()).toBeVisible();

  await page.getByLabel(copy.fields.book).selectOption({ label: 'ظلال الحكاية' });
  await page.getByLabel(copy.fields.customer).fill('mona@example.test');
  await page.getByRole('button', { name: copy.submit }).click();

  await expect
    .poll(() => calls)
    .toEqual([
      'POST /api/v1/admin/reservations {"bookId":9,"customerEmail":"mona@example.test","quantity":1}',
    ]);
});

test('cancels a reservation after the confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/reservations');
  await page.getByRole('button', { name: `${copy.cancel}: ظلال الحكاية` }).click();
  await page.getByRole('button', { name: copy.cancelConfirm }).click();

  await expect
    .poll(() => calls.map((call) => call.trim()))
    .toEqual(['POST /api/v1/admin/reservations/7/cancel']);
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/reservations');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
