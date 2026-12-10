import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the users, the details and the changes are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.usersPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

function account(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-10-12T10:00:00Z',
    email: 'mona@example.test',
    emailConfirmed: true,
    id: 4,
    isActive: true,
    name: 'منى سعيد',
    phone: '01012345678',
    role: 'Customer',
    ...over,
  };
}

const USERS = [
  account({ email: 'owner@example.test', id: 1, name: 'المالك', role: 'SuperAdmin' }),
  account(),
  account({
    createdAt: null,
    email: 'huda@example.test',
    id: 5,
    isActive: false,
    name: 'هدى',
    phone: null,
    role: 'Admin',
  }),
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

const DETAILS = {
  ...account(),
  lastLoginAt: '2026-11-01T10:00:00Z',
  orders: {
    count: 7,
    recent: [
      {
        createdAt: '2026-11-02T10:00:00Z',
        id: '00000000-0000-4000-8000-000000000001',
        orderNumber: 'ORD-1001',
        status: 'Delivered',
        total: 250,
      },
    ],
    total: 2140,
  },
};

async function signIn(page: Page, permissions = ['Users.View', 'Users.Manage', 'Orders.View']) {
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

async function serveApi(page: Page, calls: string[], items: unknown[] = USERS) {
  await page.route('**/api/v1/admin/users**', (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.pathname.endsWith('/status')) {
      calls.push(`PATCH ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({ status: 204 });
    }

    if (url.pathname.endsWith('/role')) {
      calls.push(`PUT ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({ status: 204 });
    }

    if (url.pathname.endsWith('/export')) {
      calls.push(`EXPORT ${url.search}`);

      return route.fulfill({
        body: 'id,name',
        headers: { 'content-disposition': 'attachment; filename="users-2026-12-10.csv"' },
      });
    }

    if (url.pathname.endsWith('/message')) {
      calls.push(`MESSAGE ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({ status: 204 });
    }

    if (/\/users\/\d+$/.test(url.pathname)) return route.fulfill({ json: DETAILS });

    calls.push(`LIST ${url.search}`);

    return route.fulfill({ json: paged(items) });
  });
}

test('writes to a customer and exports the accounts after a confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/users');

  await page
    .getByRole('button', { disabled: false, name: new RegExp(`^${copy.actions.message}: `) })
    .first()
    .click();

  const dialog = page.getByRole('dialog', { name: copy.message.title });

  await dialog.getByLabel(new RegExp(copy.message.subject)).fill('أهلاً');
  await dialog.getByLabel(new RegExp(copy.message.body)).fill('شكراً لطلبك');
  await dialog.getByRole('button', { name: copy.message.send }).click();
  await expect.poll(() => calls.some((call) => call.startsWith('MESSAGE'))).toBe(true);

  await page.getByRole('button', { name: copy.export }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: copy.exportConfirm }).click();
  await expect.poll(() => calls.some((call) => call.startsWith('EXPORT'))).toBe(true);
});

test('lists the users and filters by role into the URL', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/users');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('منى سعيد')).toBeVisible();

  await page.getByLabel(copy.filterRole).selectOption({ label: messages.admin.roles.Admin });
  await expect(page).toHaveURL(/role=Admin/);
  await expect.poll(() => calls.some((call) => call.includes('role=Admin'))).toBe(true);
});

test('opens the details and asks before disabling an account', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/users');
  await page.getByRole('button', { name: `${copy.actions.view}: منى سعيد` }).click();

  const panel = page.getByRole('dialog', { name: copy.details.title });

  await expect(panel.getByText('ORD-1001')).toBeVisible();
  await panel.getByRole('button', { name: copy.details.close }).click();

  await page.getByRole('button', { name: `${copy.actions.disable}: منى سعيد` }).click();
  await expect(page.getByText(copy.disableBody)).toBeVisible();
  expect(calls.some((call) => call.startsWith('PATCH'))).toBe(false);

  await page.getByRole('button', { exact: true, name: copy.disableConfirm }).click();

  await expect(page.getByText(copy.disabled)).toBeVisible();
  expect(calls.some((call) => call.includes('"isActive":false'))).toBe(true);
});

test('creates a staff account and says an email will set the password', async ({ page }) => {
  let posted = '';

  await signIn(page);
  await serveApi(page, []);
  await page.route('**/api/v1/admin/staff', (route) => {
    posted = route.request().postData() ?? '';

    return route.fulfill({ json: DETAILS, status: 201 });
  });
  await page.goto('/admin/users');
  await page.getByRole('button', { name: copy.addStaff }).click();

  const dialog = page.getByRole('dialog', { name: copy.staff.title });

  await expect(dialog.getByText(copy.staff.description)).toBeVisible();
  await dialog.getByLabel(new RegExp(copy.staff.name)).fill('سلمى');
  await dialog.getByLabel(new RegExp(copy.staff.email)).fill('salma@example.test');
  await dialog.getByRole('button', { name: copy.staff.submit }).click();

  await expect(page.getByText(copy.staff.created)).toBeVisible();
  expect(posted).toContain('salma@example.test');
});

test('hides the change buttons with Users.View only', async ({ page }) => {
  await signIn(page, ['Users.View']);
  await serveApi(page, []);
  await page.goto('/admin/users');

  await expect(page.getByText('منى سعيد')).toBeVisible();
  await expect(page.getByRole('button', { name: copy.addStaff })).toHaveCount(0);
  await expect(page.getByRole('button', { name: new RegExp(copy.actions.disable) })).toHaveCount(0);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/users');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/users**', (route) => route.fulfill({ json: {}, status: 500 }));
  await page.goto('/admin/users');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Users.View', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/users');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
