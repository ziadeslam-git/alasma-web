import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the list, the counts, one request and the decisions are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.bookRequestsPage;

const PRICE = {
  bookId: 7,
  createdAt: '2026-12-12T10:00:00Z',
  decidedAt: null,
  id: 41,
  kind: 'Price',
  publisherId: 2,
  publisherName: 'دار النيل',
  reason: null,
  staffName: 'عمر',
  staffUserId: 11,
  status: 'Pending',
  title: 'رحلة الحروف',
};

const LIST = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [
    PRICE,
    {
      ...PRICE,
      bookId: null,
      id: 42,
      kind: 'Create',
      reason: 'الغلاف ناقص',
      status: 'Rejected',
      title: 'حكايات النيل',
    },
    { ...PRICE, id: 43, kind: 'Stock', status: 'Approved', title: 'ديوان المساء' },
  ],
  page: 1,
  pageSize: 20,
  totalCount: 3,
  totalPages: 1,
};

async function signIn(page: Page, permissions = ['Roles.Manage']) {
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
        email: 'owner@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test Owner',
        id: 1,
        permissions,
        phone: null,
        preferredLanguage: 'ar',
        roles: ['SuperAdmin'],
      },
    }),
  );
}

async function serveApi(page: Page, calls: string[]) {
  await page.route('**/api/v1/admin/book-requests**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (request.method() === 'POST') {
      calls.push(`${path} ${request.postData() ?? ''}`);

      return route.fulfill({ json: PRICE });
    }
    if (path.endsWith('/counts'))
      return route.fulfill({ json: { approved: 1, pending: 1, rejected: 1 } });
    if (path.endsWith('/41'))
      return route.fulfill({
        json: {
          book: { discountPercent: 0, price: 100, title: 'رحلة الحروف' },
          changes: { discountPercent: 10, price: 120, rowVersion: 'AAA' },
          coverImageUrl: null,
          request: PRICE,
        },
      });

    return route.fulfill({ json: LIST });
  });
}

test('lists the requests and the counts', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/book-requests');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('رحلة الحروف').first()).toBeVisible();
});

test('approves a pending request from its panel', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/book-requests');
  await page.getByRole('button', { name: `${copy.view}: رحلة الحروف` }).click();
  await page.getByRole('dialog').getByRole('button', { name: copy.approve }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: copy.approve }).click();

  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toContain('/book-requests/41/approve');
});

test('rejects a pending request with a reason', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/book-requests');
  await page.getByRole('button', { name: `${copy.view}: رحلة الحروف` }).click();
  await page.getByRole('button', { name: copy.reject }).click();
  await page.getByRole('textbox').fill('السعر عالي');
  await page.getByRole('button', { name: copy.rejectDialog.confirm }).click();

  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toContain('/book-requests/41/reject');
});

test('shows the forbidden screen without Roles.Manage', async ({ page }) => {
  await signIn(page, ['Books.Edit']);
  await serveApi(page, []);
  await page.goto('/admin/book-requests');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/book-requests');
  await expect(page.getByText('رحلة الحروف').first()).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test('approves the values the owner edited and sends the whole body', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/book-requests');
  await page.getByRole('button', { name: `${copy.view}: رحلة الحروف` }).click();

  const drawer = page.getByRole('dialog');

  await drawer.getByRole('button', { name: copy.details.editBefore }).click();
  await drawer.getByLabel(copy.details.editField.replace('{field}', copy.fields.price)).fill('99');
  await drawer.getByRole('button', { name: copy.approve }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: copy.approve }).click();

  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toContain('"price":99');
  expect(calls[0]).toContain('"rowVersion":"AAA"');
});
