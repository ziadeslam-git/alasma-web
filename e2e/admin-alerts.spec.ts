import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the alerts endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.alertsPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const ALERT = {
  createdAt: '2026-12-01T10:00:00Z',
  id: 7,
  message: 'المبلغ المحوّل أقل من إجمالي الطلب',
  orderId: '11111111-1111-1111-1111-111111111111',
  orderNumber: 'ORD-1042',
  raisedBy: 3,
  raisedByName: 'منى السيد',
  resolutionNote: null,
  resolvedAt: null,
  resolvedBy: null,
  status: 'Open',
  type: 'PaymentMismatch',
};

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
        email: 'owner@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test Owner',
        id: 1,
        permissions: ['Alerts.View', 'Alerts.Resolve'],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['SuperAdmin'],
      },
    }),
  );
}

async function serveAlerts(page: Page, patches: string[]) {
  await page.route('**/api/v1/admin/alerts**', (route) => {
    if (route.request().method() === 'PATCH') {
      patches.push(route.request().url());

      return route.fulfill({
        json: { ...ALERT, resolutionNote: 'تم', resolvedAt: ALERT.createdAt, status: 'Resolved' },
      });
    }

    return route.fulfill({
      json: {
        hasNextPage: false,
        hasPreviousPage: false,
        items: patches.length === 0 ? [ALERT] : [],
        page: 1,
        pageSize: 20,
        totalCount: patches.length === 0 ? 1 : 0,
        totalPages: 1,
      },
    });
  });
}

test('resolving an alert with a note sends one PATCH', async ({ page }) => {
  const patches: string[] = [];

  await signIn(page);
  await serveAlerts(page, patches);
  await page.goto('/admin/alerts');

  await page.getByRole('button', { name: copy.resolve }).first().click({ timeout: 4000 });

  const dialog = page.getByRole('alertdialog');

  await dialog.getByRole('textbox').fill('تم مراجعة الإيصال');
  await dialog.getByRole('button', { name: copy.dialog.action }).click();
  await expect.poll(() => patches.length).toBe(1);
  expect(patches[0]).toContain('/alerts/7/resolve');
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveAlerts(page, []);
  await page.goto('/admin/alerts');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test('the search box and the type filter reach the API and stay in the URL', async ({ page }) => {
  const urls: string[] = [];

  await signIn(page);
  await page.route('**/api/v1/admin/alerts**', (route) => {
    urls.push(route.request().url());

    return route.fulfill({
      json: {
        hasNextPage: false,
        hasPreviousPage: false,
        items: [ALERT],
        page: 1,
        pageSize: 20,
        totalCount: 1,
        totalPages: 1,
      },
    });
  });
  await page.goto('/admin/alerts');
  await page.getByRole('combobox', { name: copy.typeFilter }).selectOption('PaymentMismatch');
  await expect(page).toHaveURL(/type=PaymentMismatch/);
  await page.getByRole('searchbox', { name: copy.search }).fill('1042');

  await expect(page).toHaveURL(/q=1042/);
  await expect(page).toHaveURL(/type=PaymentMismatch/);
  await expect
    .poll(() => urls.some((url) => url.includes('q=1042') && url.includes('type=PaymentMismatch')))
    .toBe(true);
});
