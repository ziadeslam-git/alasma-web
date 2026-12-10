import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the accounts and the changes are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.usersPage;
const team = messages.admin.teamPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

function account(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-10-12T10:00:00Z',
    email: 'huda@example.test',
    emailConfirmed: true,
    id: 5,
    isActive: true,
    name: 'هدى',
    phone: '01012345678',
    role: 'Admin',
    ...over,
  };
}

const ADMINS = [
  account(),
  account({
    createdAt: null,
    email: 'salma@example.test',
    id: 6,
    isActive: false,
    name: 'سلمى',
    phone: null,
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

async function signIn(page: Page, permissions = ['Users.View', 'Users.Manage', 'Roles.Manage']) {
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

async function serveApi(page: Page, calls: string[], items: unknown[] = ADMINS) {
  await page.route('**/api/v1/admin/staff', (route) => {
    calls.push(`POST ${route.request().postData() ?? ''}`);

    return route.fulfill({ json: account({ id: 9, name: 'جديد' }), status: 201 });
  });
  await page.route('**/api/v1/admin/users**', (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.pathname.endsWith('/status') || url.pathname.endsWith('/role')) {
      calls.push(`${request.method()} ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({ status: 204 });
    }

    calls.push(`LIST ${url.search}`);

    return route.fulfill({ json: paged(items) });
  });
}

test('lists the admins and filters the role into the URL', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/team');

  await expect(page.getByRole('heading', { level: 1, name: team.title })).toBeVisible();
  await expect(page.getByText('هدى')).toBeVisible();
  await expect.poll(() => calls.some((call) => call.includes('role=Admin'))).toBe(true);
  await page.getByLabel(copy.filterRole).selectOption({ label: messages.admin.roles.Developer });
  await expect(page).toHaveURL(/role=Developer/);
  await expect.poll(() => calls.some((call) => call.includes('role=Developer'))).toBe(true);
});

test('shows the publisher staff tab as inert and links to the role permissions', async ({
  page,
}) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team');

  await expect(page.getByText(team.tabs.publishers)).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(team.tabs.publishers) })).toHaveCount(0);
  await expect(page.getByRole('link', { name: team.permissionsLink })).toHaveAttribute(
    'href',
    '/admin/permissions',
  );
});

test('asks before disabling an admin and before taking the admin role away', async ({ page }) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 760,
    'the row actions are checked on the wide layouts',
  );

  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/team');
  await page.getByRole('button', { name: `${copy.actions.disable}: هدى` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: copy.disableConfirm }).click();
  await expect.poll(() => calls.some((call) => call.startsWith('PATCH'))).toBe(true);
  expect(calls.find((call) => call.startsWith('PATCH'))).toContain('"isActive":false');

  await page.getByRole('button', { name: `${team.remove.action}: هدى` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: team.remove.confirm }).click();
  await expect.poll(() => calls.some((call) => call.startsWith('PUT'))).toBe(true);
  expect(calls.find((call) => call.startsWith('PUT'))).toContain('"role":"Customer"');
});

test('adds an admin from the name and email', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/team');
  await page.getByRole('button', { name: team.addAdmin }).click();

  const dialog = page.getByRole('dialog');

  await dialog.getByLabel(new RegExp(copy.staff.name)).fill('جديد');
  await dialog.getByLabel(new RegExp(copy.staff.email)).fill('new@example.test');
  await dialog.getByRole('button', { name: copy.staff.submit }).click();

  await expect(page.getByText(copy.staff.created)).toBeVisible();
  expect(calls.find((call) => call.startsWith('POST'))).toContain('new@example.test');
});

test('hides the change buttons with Users.View only', async ({ page }) => {
  await signIn(page, ['Users.View']);
  await serveApi(page, []);
  await page.goto('/admin/team');

  await expect(page.getByText('هدى')).toBeVisible();
  await expect(page.getByRole('button', { name: team.addAdmin })).toHaveCount(0);
  await expect(page.getByRole('link', { name: team.permissionsLink })).toHaveCount(0);
  await expect(page.getByRole('button', { name: new RegExp(copy.actions.disable) })).toHaveCount(0);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/team');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/users**', (route) => route.fulfill({ json: {}, status: 500 }));
  await page.goto('/admin/team');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Users.View', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/team');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team');
  await expect(page.getByRole('heading', { level: 1, name: team.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
