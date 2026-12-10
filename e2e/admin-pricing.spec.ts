import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session and the pricing endpoints are answered by the test. `features` stays empty on purpose: the
// Marketing.Coupons flag gates only the customer side, so the admin coupons screen must open without it.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.pricing;
const PROBLEM = 'application/problem+json';
const PERMS = ['Coupons.Manage', 'Books.EditPrice'];
const ROW_VERSION = 'AAAAAAAAB9E=';

type Json = Record<string, unknown>;

function coupon(over: Json = {}): Json {
  return {
    code: 'WELCOME10',
    createdAt: '2026-10-01T10:00:00Z',
    discountType: 'Percent',
    discountValue: 10,
    endsAt: '2026-12-31T21:59:59Z',
    id: 5,
    isActive: true,
    isExpired: false,
    maxDiscountAmount: null,
    maxUsesPerUser: 1,
    maxUsesTotal: 500,
    minOrderAmount: null,
    startsAt: '2026-10-01T00:00:00Z',
    usedCount: 132,
    ...over,
  };
}

function book(over: Json = {}): Json {
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 20,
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
    ...over,
  };
}

function paged(items: Json[]): Json {
  return {
    hasNextPage: false,
    hasPreviousPage: false,
    items,
    page: 1,
    pageSize: 20,
    totalCount: items.length,
    totalPages: 1,
  };
}

async function signIn(page: Page, permissions: string[]) {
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
}

test.describe('coupons', () => {
  test('opens without the Marketing.Coupons flag and sends the status in its exact case', async ({
    page,
  }) => {
    const queries: string[] = [];

    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/coupons?**', (route) => {
      queries.push(new URL(route.request().url()).search);

      return route.fulfill({ json: paged([coupon()]) });
    });
    await page.goto('/admin/coupons?status=Active');
    await expect(page.getByRole('heading', { name: copy.coupons.title })).toBeVisible();
    await expect(page.getByText('WELCOME10').first()).toBeVisible();
    expect(queries.some((query) => query.includes('status=Active'))).toBe(true);

    queries.length = 0;
    await page.goto('/admin/coupons?status=active');
    await expect(page.getByText('WELCOME10').first()).toBeVisible();
    expect(queries.length).toBeGreaterThan(0);
    expect(queries.every((query) => !query.includes('status'))).toBe(true);
  });

  test('limits a new coupon to a chosen section', async ({ page }) => {
    let body = '';

    await signIn(page, PERMS);
    await page.route('**/api/v1/categories', (route) =>
      route.fulfill({
        json: [
          { bookCount: 3, children: [], id: 11, imageUrl: null, name: 'روايات', slug: 'novels' },
        ],
      }),
    );
    await page.route('**/api/v1/admin/books/options**', (route) =>
      route.fulfill({ json: paged([{ id: 9, title: 'ظلال الحكاية' }]) }),
    );
    await page.route('**/api/v1/admin/coupons?**', (route) => route.fulfill({ json: paged([]) }));
    await page.route('**/api/v1/admin/coupons', (route) => {
      if (route.request().method() !== 'POST') return route.continue();

      body = route.request().postData() ?? '';

      return route.fulfill({ body: '{}', contentType: 'application/json', status: 409 });
    });
    await page.goto('/admin/coupons');
    await page.getByLabel(/^الكود/).fill('NOVELS');
    await page.getByLabel(/^القيمة/).fill('10');
    await page.getByRole('checkbox', { name: 'روايات' }).check();
    await page.getByRole('button', { name: copy.save, exact: true }).click();

    await expect.poll(() => body).toContain('"categoryIds":[11]');
    expect(body).toContain('"bookIds":[]');
  });

  test('shows a taken code as an error on the code field', async ({ page }) => {
    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/coupons?**', (route) => route.fulfill({ json: paged([]) }));
    await page.route('**/api/v1/admin/coupons', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({
            body: JSON.stringify({
              code: 'coupon_code_taken',
              status: 409,
              title: 'x',
              type: 'about:blank',
            }),
            contentType: PROBLEM,
            status: 409,
          })
        : route.continue(),
    );
    await page.goto('/admin/coupons');
    await page.getByLabel(/^الكود/).fill('EID50');
    await page.getByLabel(/^القيمة/).fill('15');
    await page.getByRole('button', { name: copy.save, exact: true }).click();
    await expect(page.getByText(copy.coupons.errors.duplicate)).toBeVisible();
  });
});

test.describe('discounts', () => {
  test('changes a book price after a confirm, with the rowVersion of the book', async ({
    page,
  }) => {
    let body: Json = {};

    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/books?**', (route) =>
      route.fulfill({ json: paged([book()]) }),
    );
    await page.route('**/api/v1/admin/books/9', (route) =>
      route.fulfill({ json: { ...book(), rowVersion: ROW_VERSION } }),
    );
    await page.route('**/api/v1/admin/books/9/price', async (route) => {
      body = route.request().postDataJSON() as Json;

      return route.fulfill({ json: { ...book({ discountPercent: 30 }), rowVersion: ROW_VERSION } });
    });
    await page.goto('/admin/discounts');
    await page.getByRole('button', { name: `${copy.discounts.editPrice} ظلال الحكاية` }).click();

    const discount = page.getByLabel(copy.discounts.discountLabel);

    await discount.fill('30');
    await page.getByLabel(messages.admin.bookOps.price.startsAt).fill('2026-12-10');
    await page.getByLabel(messages.admin.bookOps.price.endsAt).fill('2026-12-31');
    await page.getByRole('button', { name: copy.save, exact: true }).click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: copy.discounts.confirm })
      .click();
    await expect.poll(() => body.discountPercent).toBe(30);
    expect(body.price).toBe(150);
    expect(body.discountStartsAt).toBe('2026-12-09T22:00:00.000Z');
    expect(body.discountEndsAt).toBe('2026-12-31T21:59:59.000Z');
  });
});
