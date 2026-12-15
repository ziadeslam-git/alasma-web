import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the subscribers and the export are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.newsletterPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;
const FILE_NAME = 'subscribers-2026-12-05.csv';

const SUBSCRIBERS = [
  {
    email: 'ahmed@example.test',
    id: 1,
    isActive: true,
    subscribedAt: '2026-10-12T10:00:00Z',
    unsubscribedAt: null,
  },
  {
    email: 'mona@example.test',
    id: 2,
    isActive: true,
    subscribedAt: '2026-10-10T10:00:00Z',
    unsubscribedAt: null,
  },
  {
    email: 'old@example.test',
    id: 3,
    isActive: false,
    subscribedAt: '2026-10-01T10:00:00Z',
    unsubscribedAt: '2026-11-01T10:00:00Z',
  },
];

const paged = (items: unknown[]) => ({
  hasNextPage: false,
  hasPreviousPage: false,
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
  totalPages: 1,
});

async function signIn(page: Page, permissions = ['Subscribers.View']) {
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
        features: [{ isEnabled: true, key: 'Marketing.Newsletter' }],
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

async function serveApi(page: Page, calls: string[], items: unknown[] = SUBSCRIBERS) {
  await page.route('**/api/v1/admin/subscribers**', (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.pathname.endsWith('/export')) {
      calls.push(`EXPORT ${url.search}`);

      return route.fulfill({
        body: '﻿email\r\nahmed@example.test\r\n',
        headers: {
          'access-control-expose-headers': 'content-disposition',
          'content-disposition': `attachment; filename="${FILE_NAME}"`,
          'content-type': 'text/csv; charset=utf-8',
        },
      });
    }

    calls.push(`LIST ${url.search}`);

    return route.fulfill({ json: paged(items) });
  });
}

test('lists the subscribers and filters by status', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/newsletter');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('ahmed@example.test')).toBeVisible();
  await expect(page.locator('span', { hasText: copy.status.Active }).first()).toBeVisible();
  await expect(page.locator('span', { hasText: copy.status.Unsubscribed }).first()).toBeVisible();

  await page.getByLabel(copy.filterStatus).selectOption({ label: copy.status.Unsubscribed });
  await expect(page).toHaveURL(/status=Unsubscribed/);
  await expect.poll(() => calls.some((call) => call.includes('status=Unsubscribed'))).toBe(true);
});

test('asks before the export and downloads the named file', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/newsletter');
  await page.getByRole('button', { name: copy.export }).click();

  expect(calls.some((call) => call.startsWith('EXPORT'))).toBe(false);

  const download = page.waitForEvent('download');

  await page.getByRole('button', { exact: true, name: copy.exportConfirm }).click();

  expect((await download).suggestedFilename()).toBe(FILE_NAME);
  expect(calls.some((call) => call.startsWith('EXPORT'))).toBe(true);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/newsletter');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/subscribers**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.goto('/admin/newsletter');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Subscribers.View', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/newsletter');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/newsletter');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test('on a phone the subscriber cards can be selected for the bulk delete', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, ['Subscribers.View', 'Users.Manage']);
  await serveApi(page, []);
  await page.goto('/admin/newsletter');

  const boxes = page.getByRole('checkbox', { name: copy.selectRow });

  await expect(boxes.first()).toBeVisible();
  await boxes.first().check();
  await boxes.nth(1).check();
  await expect(
    page.getByRole('button', { name: copy.bulkDelete.replace('{count}', '2') }),
  ).toBeVisible();
});
