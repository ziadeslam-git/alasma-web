import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session and the two book endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.books;

function book(id: number, over: Record<string, unknown> = {}) {
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 0,
    id,
    internalCode: `BK-${id}`,
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: `97800000000${id}`,
    lowStockThreshold: 5,
    price: 120,
    slug: `book-${id}`,
    status: 'Published',
    stockQuantity: 42,
    title: `كتاب رقم ${id}`,
    ...over,
  };
}

const paged = (items: object[], totalCount = items.length) => ({
  hasNextPage: false,
  hasPreviousPage: false,
  items,
  page: 1,
  pageSize: 25,
  totalCount,
  totalPages: 1,
});

async function signIn(page: Page, permissions: string[], requests: URLSearchParams[] = []) {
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
        features: [],
        fullName: 'Test Admin',
        id: 1,
        permissions,
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
  await page.route('**/api/v1/admin/books/low-stock?*', (route) =>
    route.fulfill({ json: paged([], 3) }),
  );
  await page.route('**/api/v1/admin/books?*', (route) => {
    requests.push(new URL(route.request().url()).searchParams);

    return route.fulfill({
      json: paged([book(1, { discountPercent: 10 }), book(2, { stockQuantity: 2 })], 2),
    });
  });
}

test.describe('admin books list', () => {
  test('lists the books with the stock tone and the discount', async ({ page }) => {
    await signIn(page, ['Books.Edit']);
    await page.goto('/admin/books');

    await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
    await expect(page.getByText('كتاب رقم 1').first()).toBeVisible();
    // the discount column is a low-priority one: the phone card hides it, so only its presence is checked
    await expect(page.getByText('خصم 10%')).toHaveCount(1);
    await expect(page.locator('[data-tone="low"]')).toHaveText(['2']);
  });

  test('a tab goes into the URL and the request carries the status by name', async ({ page }) => {
    const requests: URLSearchParams[] = [];

    await signIn(page, ['Books.Edit'], requests);
    await page.goto('/admin/books');
    await expect(page.getByText('كتاب رقم 1').first()).toBeVisible();

    await page.getByRole('button', { name: copy.tabs.OutOfPrint }).click();

    await expect(page).toHaveURL(/status=OutOfPrint/);
    await expect.poll(() => requests.some((p) => p.get('status') === 'OutOfPrint')).toBe(true);
  });

  test('the low stock tab asks for lowStock and the deleted tab for includeDeleted', async ({
    page,
  }) => {
    const requests: URLSearchParams[] = [];

    await signIn(page, ['Books.Edit'], requests);
    await page.goto('/admin/books?view=lowStock');
    await expect(page.getByText('كتاب رقم 1').first()).toBeVisible();
    expect(requests.some((p) => p.get('lowStock') === 'true')).toBe(true);

    await page.getByRole('button', { name: copy.tabs.deleted }).click();
    await expect.poll(() => requests.some((p) => p.get('includeDeleted') === 'true')).toBe(true);
  });

  test('has no horizontal scroll on a phone', async ({ page }) => {
    await signIn(page, ['Books.Edit']);
    await page.goto('/admin/books');
    await expect(page.getByText('كتاب رقم 1').first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('stays closed for an admin without Books.Edit', async ({ page }) => {
    await signIn(page, ['Orders.View']);
    await page.goto('/admin/books');

    await expect(page.getByRole('heading', { level: 1, name: copy.title })).toHaveCount(0);
  });
});
