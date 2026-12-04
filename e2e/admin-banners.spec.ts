import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the banners are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.bannersPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;
const PIXEL =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const base = {
  createdAt: '2026-09-01T10:00:00Z',
  imageUrl: `data:image/png;base64,${PIXEL}`,
  isActive: true,
  linkUrl: '/books',
  placement: 'home',
  updatedAt: null,
};
const BANNERS = [
  {
    ...base,
    displayOrder: 1,
    endsAt: '2026-10-31T10:00:00Z',
    id: 1,
    startsAt: '2026-10-01T10:00:00Z',
    state: 'Active',
    title: 'بانر الخريف',
  },
  {
    ...base,
    displayOrder: 2,
    endsAt: '2099-02-05T10:00:00Z',
    id: 2,
    startsAt: '2099-01-20T10:00:00Z',
    state: 'Scheduled',
    title: 'معرض الكتاب',
  },
  {
    ...base,
    displayOrder: 3,
    endsAt: '2026-06-30T10:00:00Z',
    id: 3,
    startsAt: '2026-06-01T10:00:00Z',
    state: 'Expired',
    title: 'عرض الصيف',
  },
  {
    ...base,
    displayOrder: 4,
    endsAt: null,
    id: 4,
    isActive: false,
    startsAt: null,
    state: 'Hidden',
    title: 'بانر مخفي',
  },
];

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
        features: [{ isEnabled: true, key: 'Marketing.Banners' }],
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

type Call = { body: string | null; line: string };

async function serveApi(page: Page, calls: Call[], items: unknown[] = BANNERS) {
  await page.route('**/api/v1/admin/banners**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (request.method() === 'GET') return route.fulfill({ json: items });

    calls.push({ body: request.postData(), line: `${request.method()} ${path}` });

    if (request.method() === 'DELETE' || path.endsWith('/reorder')) {
      return route.fulfill({ status: 204 });
    }

    return route.fulfill({ json: BANNERS[0], status: request.method() === 'POST' ? 201 : 200 });
  });
}

test('lists the banners with their four states', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/banners');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('بانر الخريف')).toBeVisible();
  await expect(page.getByText(copy.status.Active, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.status.Scheduled, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.status.Expired, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.status.Hidden, { exact: true })).toBeVisible();
});

test('creates a banner with an image and a valid link', async ({ page }) => {
  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByLabel(copy.fields.image).setInputFiles({
    buffer: Buffer.from(PIXEL, 'base64'),
    mimeType: 'image/png',
    name: 'b.png',
  });
  await page.getByLabel(copy.fields.title, { exact: true }).fill('بانر جديد');
  await page.getByLabel(copy.fields.link).fill('/books');
  await page.getByRole('button', { name: copy.submit }).click();

  await expect.poll(() => calls.map((call) => call.line)).toEqual(['POST /api/v1/admin/banners']);
  expect(calls[0]?.body).toContain('name="image"');
  expect(calls[0]?.body).toContain('/books');
});

test('rejects a link outside the site before any request', async ({ page }) => {
  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByLabel(copy.fields.image).setInputFiles({
    buffer: Buffer.from(PIXEL, 'base64'),
    mimeType: 'image/png',
    name: 'b.png',
  });
  await page.getByLabel(copy.fields.link).fill('http://evil.test/x');
  await page.getByRole('button', { name: copy.submit }).click();

  await expect(page.getByText(copy.errors.link)).toBeVisible();
  expect(calls).toEqual([]);
});

test('edits a banner', async ({ page }) => {
  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByRole('button', { name: `${copy.edit}: بانر الخريف` }).click();
  await expect(page.getByLabel(copy.fields.title, { exact: true })).toHaveValue('بانر الخريف');
  await page.getByRole('button', { name: copy.submit }).click();

  await expect.poll(() => calls.map((call) => call.line)).toEqual(['PUT /api/v1/admin/banners/1']);
});

test('deletes a banner only after the confirmation', async ({ page }) => {
  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByRole('button', { name: `${copy.delete}: معرض الكتاب` }).click();

  expect(calls).toEqual([]);

  await page.getByRole('button', { exact: true, name: copy.deleteConfirm }).click();

  await expect
    .poll(() => calls.map((call) => call.line))
    .toEqual(['DELETE /api/v1/admin/banners/2']);
});

test('reorders with the arrows and sends every banner id', async ({ page }) => {
  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByRole('button', { name: `${copy.moveDown}: بانر الخريف` }).click();

  await expect
    .poll(() => calls.map((call) => call.line))
    .toEqual(['PUT /api/v1/admin/banners/reorder']);
  expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({
    bannerIds: [2, 1, 3, 4],
    placement: 'home',
  });
});

test('reorders by dragging a banner onto another', async ({ page }, testInfo) => {
  // HTML5 drag needs a mouse: on the phone project the arrow buttons are the way (covered by the test above).
  test.skip(testInfo.project.name === 'mobile-360', 'drag needs a mouse');

  const calls: Call[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/banners');
  await page.getByText('عرض الصيف').dragTo(page.getByText('بانر الخريف'));

  await expect
    .poll(() => calls.map((call) => call.line))
    .toEqual(['PUT /api/v1/admin/banners/reorder']);
  expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({
    bannerIds: [3, 1, 2, 4],
    placement: 'home',
  });
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/banners');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/banners**', (route) =>
    route.fulfill({ status: 500, json: {} }),
  );
  await page.goto('/admin/banners');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Content.Manage', async ({ page }) => {
  await signIn(page, ['Reviews.Moderate']);
  await serveApi(page, []);
  await page.goto('/admin/banners');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/banners');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
