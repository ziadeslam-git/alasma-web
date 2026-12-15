import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the bundles and the book search are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.bundles;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const BUNDLE = {
  bookCount: 2,
  booksTotal: 400,
  createdAt: '2026-10-01T10:00:00Z',
  discountPercent: null,
  endsAt: '2026-12-31T21:59:59Z',
  fixedPrice: 300,
  id: 4,
  imageUrl: null,
  isActive: true,
  isExpired: false,
  items: [{ bookId: 9, coverImageUrl: null, quantity: 2, title: 'ظلال الحكاية' }],
  price: 300,
  pricingType: 'FixedPrice',
  slug: 'summer',
  startsAt: '2026-10-01T00:00:00Z',
  title: 'عرض الصيف',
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
  pageSize: 6,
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
        features: [{ isEnabled: true, key: 'Catalog.Bundles' }],
        fullName: 'Test Admin',
        id: 1,
        permissions: ['Bundles.Manage'],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
}

async function serveApi(page: Page, posts: string[]) {
  await page.route('**/api/v1/admin/books/options**', (route) =>
    route.fulfill({ json: paged([{ id: 9, title: BOOK.title }]) }),
  );
  await page.route('**/api/v1/admin/bundles**', (route) => {
    if (route.request().method() === 'POST') {
      posts.push(route.request().postData() ?? '');

      return route.fulfill({ json: { ...BUNDLE, items: [] }, status: 201 });
    }

    if (/\/admin\/bundles\/\d+/.test(route.request().url())) {
      const item = { bookId: 9, quantity: 1, slug: BOOK.slug, title: BOOK.title };

      return route.fulfill({
        json: { ...BUNDLE, booksTotal: 300, items: [item], price: 300, saving: 0 },
      });
    }

    return route.fulfill({ json: paged([BUNDLE]) });
  });
}

test('lists the bundles and creates one with a book', async ({ page }) => {
  const posts: string[] = [];

  await signIn(page);
  await serveApi(page, posts);
  await page.goto('/admin/bundles');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('عرض الصيف')).toBeVisible();

  await page.getByLabel(/^الاسم/).fill('عرض جديد');
  await page.getByLabel(copy.fields.books).selectOption({ label: 'ظلال الحكاية' });
  await page.getByLabel(/^السعر/).fill('250');
  await page.getByRole('button', { name: copy.save }).click();

  await expect.poll(() => posts.length).toBe(1);
  expect(posts[0]).toContain('[{"bookId":9,"quantity":1}]');
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/bundles');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
