import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the reviews are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.reviewsPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const REVIEW = {
  bookId: 9,
  bookSlug: 'b9',
  bookTitle: 'ظلال الحكاية',
  comment: 'كتاب يحتضن الروح',
  createdAt: '2026-10-01T10:00:00Z',
  id: 4,
  isVerifiedPurchase: true,
  rating: 5,
  reviewedAt: null,
  reviewedBy: null,
  reviewerName: 'سارة جمال',
  status: 'Pending',
  userId: 3,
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
        features: [{ isEnabled: true, key: 'Catalog.Reviews' }],
        fullName: 'Test Admin',
        id: 1,
        permissions: ['Reviews.Moderate'],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
}

async function serveApi(page: Page, calls: string[]) {
  await page.route('**/api/v1/admin/reviews**', (route) => {
    const request = route.request();

    const url = new URL(request.url());

    if (url.pathname.endsWith('/counts')) {
      return route.fulfill({
        json: { approved: 7, averageRating: 4.37, pending: 3, rejected: 2, total: 12 },
      });
    }

    if (request.method() === 'GET') return route.fulfill({ json: paged([REVIEW]) });

    if (url.pathname.endsWith('/bulk')) {
      calls.push(`BULK ${request.postData() ?? ''}`);

      return route.fulfill({ json: { failed: [], updated: 1 } });
    }

    calls.push(`${request.method()} ${url.pathname}`);

    return route.fulfill({ status: 204 });
  });
}

test('lists the reviews, filters by status and approves one', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/reviews');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('سارة جمال')).toBeVisible();

  await page.getByLabel(copy.filterStatus).selectOption({ label: copy.status.Approved });
  await expect(page).toHaveURL(/status=Approved/);

  await page.getByRole('button', { name: `${copy.approve}: سارة جمال` }).click();
  await expect.poll(() => calls).toEqual(['POST /api/v1/admin/reviews/4/approve']);
});

test('approves the chosen review in one go', async ({ page }, testInfo) => {
  // Under 760px the table turns into cards without selection boxes.
  test.skip(
    (page.viewportSize()?.width ?? 0) < 760,
    `no selection boxes at ${testInfo.project.name}`,
  );

  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/reviews');
  await expect(page.getByText('4.37')).toBeVisible();
  await page.getByRole('checkbox', { name: `${copy.selectRow}: سارة جمال` }).check();
  await page.getByRole('button', { name: copy.bulk.approve }).click();

  await expect.poll(() => calls).toEqual([expect.stringContaining('BULK')]);
  expect(calls[0]).toContain('"action":"Approve"');
  expect(calls[0]).toContain('"ids":[4]');
});

test('hides a review after the confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/reviews');
  await page.getByRole('button', { name: `${copy.hide}: سارة جمال` }).click();
  await page.getByRole('button', { exact: true, name: copy.hideConfirm }).click();

  await expect.poll(() => calls).toEqual(['POST /api/v1/admin/reviews/4/reject']);
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/reviews');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
