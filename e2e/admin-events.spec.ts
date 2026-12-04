import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the events are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.eventsPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const base = {
  createdAt: '2026-10-01T10:00:00Z',
  endsAt: null,
  imageUrl: null,
  isActive: true,
  updatedAt: null,
};
const EVENTS = [
  {
    ...base,
    id: 1,
    location: 'المكان',
    slug: 'a',
    startsAt: '2099-10-25T10:00:00Z',
    title: 'حفل توقيع «ظلال الحكاية»',
  },
  {
    ...base,
    id: 2,
    location: null,
    slug: 'b',
    startsAt: '2099-01-20T10:00:00Z',
    title: 'مشاركة الدار في معرض الكتاب',
  },
  {
    ...base,
    id: 3,
    location: null,
    slug: 'c',
    startsAt: '2020-10-03T10:00:00Z',
    title: 'صدور «أغنية المساء»',
  },
  {
    ...base,
    id: 4,
    isActive: false,
    location: null,
    slug: 'd',
    startsAt: '2099-02-01T10:00:00Z',
    title: 'عنوان خبر',
  },
];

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
        features: [{ isEnabled: true, key: 'Marketing.Events' }],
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

async function serveApi(page: Page, calls: string[], items: unknown[] = EVENTS) {
  await page.route('**/api/v1/admin/events**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (request.method() === 'GET' && path.endsWith('/events')) {
      return route.fulfill({ json: paged(items) });
    }

    if (request.method() === 'GET') {
      return route.fulfill({ json: { ...EVENTS[0], description: '<p>تفاصيل</p>' } });
    }

    calls.push(`${request.method()} ${path}`);

    if (request.method() === 'DELETE') return route.fulfill({ status: 204 });

    return route.fulfill({
      json: { ...EVENTS[0], description: '' },
      status: request.method() === 'POST' ? 201 : 200,
    });
  });
}

test('lists the events with their status and creates one', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/events');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('حفل توقيع «ظلال الحكاية»')).toBeVisible();
  await expect(page.getByText(copy.status.upcoming, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(copy.status.published, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.status.draft, { exact: true })).toBeVisible();

  await page.getByLabel(copy.fields.title).fill('معرض جديد');
  await page.getByLabel(copy.fields.date).fill('2026-10-25');
  await page.getByRole('button', { name: copy.submit }).click();

  await expect.poll(() => calls).toEqual(['POST /api/v1/admin/events']);
});

test('edits an event after loading its details', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/events');
  await page.getByRole('button', { name: `${copy.edit}: حفل توقيع «ظلال الحكاية»` }).click();

  await expect(page.getByLabel(copy.fields.details)).toHaveValue('<p>تفاصيل</p>');

  await page.getByRole('button', { name: copy.submit }).click();

  await expect.poll(() => calls).toEqual(['PUT /api/v1/admin/events/1']);
});

test('deletes an event only after the confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/events');
  await page.getByRole('button', { name: `${copy.delete}: حفل توقيع «ظلال الحكاية»` }).click();

  expect(calls).toEqual([]);

  await page.getByRole('button', { exact: true, name: copy.deleteConfirm }).click();

  await expect.poll(() => calls).toEqual(['DELETE /api/v1/admin/events/1']);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/events');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/events**', (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto('/admin/events');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Content.Manage', async ({ page }) => {
  await signIn(page, ['Reviews.Moderate']);
  await serveApi(page, []);
  await page.goto('/admin/events');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/events');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
