import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the permission endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.permissionsPage;
const MANAGE = 'Roles.Manage';
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;
const ROLE = '**/api/v1/admin/roles/Admin/**';

const CATALOG = [
  {
    descriptionAr: 'عرض الطلبات',
    group: 'الطلبات',
    isGrantable: true,
    isSensitive: false,
    key: 'Orders.View',
    nameAr: 'عرض الطلبات',
  },
];

const HISTORY = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [],
  page: 1,
  pageSize: 10,
  totalCount: 0,
  totalPages: 1,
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
        permissions: [MANAGE],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['SuperAdmin'],
      },
    }),
  );
  await page.route('**/api/v1/admin/permissions/catalog', (route) =>
    route.fulfill({ json: CATALOG }),
  );
}

async function serveRole(page: Page, patches: string[]) {
  await page.route(ROLE, (route) => {
    const url = route.request().url();

    if (route.request().method() === 'PATCH') {
      patches.push(url);

      return route.fulfill({
        json: { blockedByFeature: false, enabled: false, key: 'Orders.View' },
      });
    }

    if (url.includes('/history')) return route.fulfill({ json: HISTORY });

    if (url.includes('/features')) {
      return route.fulfill({ json: { features: [], role: 'Admin' } });
    }

    return route.fulfill({
      json: {
        permissions: [{ blockedByFeature: false, enabled: true, key: 'Orders.View' }],
        role: 'Admin',
      },
    });
  });
}

test('switching a permission off sends one PATCH and confirms it', async ({ page }) => {
  const patches: string[] = [];

  await signIn(page);
  await serveRole(page, patches);
  await page.goto('/admin/permissions');

  const toggle = page.getByRole('switch', {
    name: copy.permissions.toggleLabel.replace('{name}', 'عرض الطلبات'),
  });

  await expect(toggle).toBeChecked();
  await toggle.click({ timeout: 4000 });
  await expect.poll(() => patches.length).toBe(1);

  await expect(page.getByText(copy.saved).first()).toBeVisible();
  expect(patches).toHaveLength(1);
  expect(patches[0]).toContain('/permissions/Orders.View');
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveRole(page, []);
  await page.goto('/admin/permissions');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
