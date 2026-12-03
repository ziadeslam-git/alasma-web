import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the dev flag endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.devPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const FLAGS = [
  {
    description: 'صفحة مقارنة الكتب للعميل',
    displayNameAr: 'مقارنة الكتب',
    isEnabled: true,
    key: 'Catalog.Compare',
    module: 'Catalog',
    updatedAt: '2026-12-01T10:00:00Z',
    visibleToOwner: true,
  },
];

async function signIn(page: Page, roles: string[]) {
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
        email: 'dev@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test Developer',
        id: 1,
        permissions: [],
        phone: null,
        preferredLanguage: 'ar',
        roles,
      },
    }),
  );
}

async function serveFlags(page: Page, puts: string[]) {
  await page.route('**/api/v1/dev/feature-flags**', (route) => {
    if (route.request().method() === 'PUT') {
      puts.push(route.request().url());

      return route.fulfill({ json: { ...FLAGS[0], isEnabled: false } });
    }

    return route.fulfill({ json: FLAGS });
  });
}

test('switching a flag off asks first and sends one PUT', async ({ page }) => {
  const puts: string[] = [];

  await signIn(page, ['Developer']);
  await serveFlags(page, puts);
  await page.goto('/admin/dev');

  await page.getByRole('switch', { name: 'تفعيل مقارنة الكتب' }).click({ timeout: 4000 });
  expect(puts).toHaveLength(0);
  await page.getByRole('alertdialog').getByRole('button', { name: copy.dialog.disable }).click();
  await expect.poll(() => puts.length).toBe(1);
  expect(puts[0]).toContain('/dev/feature-flags/Catalog.Compare');
});

test('an owner without the Developer role gets the 403 screen and no request', async ({ page }) => {
  const puts: string[] = [];
  let hasRead = false;

  await signIn(page, ['SuperAdmin']);
  await page.route('**/api/v1/dev/feature-flags**', (route) => {
    hasRead = true;

    return route.fulfill({ json: FLAGS });
  });
  await serveFlags(page, puts);
  await page.goto('/admin/dev');

  await expect(page.getByRole('heading', { name: messages.admin.forbidden.title })).toBeVisible();
  expect(hasRead).toBe(false);
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page, ['Developer']);
  await serveFlags(page, []);
  await page.goto('/admin/dev');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
