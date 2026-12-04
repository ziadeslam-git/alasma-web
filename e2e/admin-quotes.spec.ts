import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the quotes and the books are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.quotesPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const QUOTES = [
  ['ظلال الحكاية', 'بعض الظلال أطول من أصحابها.'],
  ['ليالي القاهرة', 'القاهرة مدينة تحفظ أسماء من يحبها.'],
  ['همس الصحراء', 'الصحراء ليست فراغًا، بل ذاكرة.'],
].map(([bookTitle, text], index) => ({
  authorId: null,
  authorName: null,
  bookId: index + 1,
  bookTitle,
  createdAt: '2026-10-01T10:00:00Z',
  displayDate: null,
  id: index + 1,
  isActive: true,
  text,
  updatedAt: null,
}));

const BOOKS = ['ظلال الحكاية', 'ليالي القاهرة'].map((title, index) => ({
  coverImageUrl: null,
  id: index + 1,
  slug: `b${index + 1}`,
  status: 'Published',
  title,
}));

const paged = (items: unknown[]) => ({
  hasNextPage: false,
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
  totalPages: 1,
});

async function signIn(page: Page, permissions = ['Content.Manage']) {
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
        features: [{ isEnabled: true, key: 'Marketing.Quotes' }],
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

async function serveApi(page: Page, calls: string[], items: unknown[] = QUOTES) {
  await page.route('**/api/v1/admin/books**', (route) => route.fulfill({ json: paged(BOOKS) }));
  await page.route('**/api/v1/admin/quotes**', (route) => {
    const request = route.request();

    if (request.method() === 'GET') return route.fulfill({ json: paged(items) });

    calls.push(`${request.method()} ${new URL(request.url()).pathname}`);

    if (request.method() === 'DELETE') return route.fulfill({ status: 204 });

    return route.fulfill({ json: QUOTES[0], status: request.method() === 'POST' ? 201 : 200 });
  });
}

test('lists the quotes and creates one', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/quotes');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('«بعض الظلال أطول من أصحابها.»')).toBeVisible();
  await expect(page.getByRole('heading', { name: copy.formTitle })).toBeVisible();

  await page.getByLabel(copy.fields.book).selectOption({ label: 'ليالي القاهرة' });
  await page.getByLabel(copy.fields.text).fill('اقتباس جديد');
  await page.getByRole('button', { exact: true, name: copy.submit }).click();

  await expect.poll(() => calls).toEqual(['POST /api/v1/admin/quotes']);
});

test('edits a quote in the side panel', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/quotes');
  await page.getByRole('button', { name: `${copy.edit}: ${QUOTES[0]?.text}` }).click();

  await expect(page.getByRole('heading', { name: copy.editTitle })).toBeVisible();
  await expect(page.getByLabel(copy.fields.text)).toHaveValue(QUOTES[0]?.text ?? '');

  await page.getByRole('button', { exact: true, name: copy.submit }).click();

  await expect.poll(() => calls).toEqual(['PUT /api/v1/admin/quotes/1']);
});

test('deletes a quote only after the confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/quotes');
  await page.getByRole('button', { name: `${copy.delete}: ${QUOTES[0]?.text}` }).click();

  expect(calls).toEqual([]);

  await page.getByRole('button', { exact: true, name: copy.deleteConfirm }).click();

  await expect.poll(() => calls).toEqual(['DELETE /api/v1/admin/quotes/1']);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/quotes');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/books**', (route) => route.fulfill({ json: paged(BOOKS) }));
  await page.route('**/api/v1/admin/quotes**', (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto('/admin/quotes');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Content.Manage', async ({ page }) => {
  await signIn(page, ['Reviews.Moderate']);
  await serveApi(page, []);
  await page.goto('/admin/quotes');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/quotes');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
