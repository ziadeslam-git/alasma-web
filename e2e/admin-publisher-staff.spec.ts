import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the list, the publisher options and the changes are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const pub = messages.admin.teamPage.publishers;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const STAFF = {
  items: [
    {
      email: 'omar@example.test',
      id: 11,
      isActive: true,
      name: 'عمر',
      phone: '01011112222',
      publishers: [
        { id: 2, name: 'دار النيل' },
        { id: 3, name: 'دار الشروق' },
      ],
    },
    {
      email: 'nada@example.test',
      id: 12,
      isActive: false,
      name: 'ندى',
      phone: null,
      publishers: [{ id: 3, name: 'دار الشروق' }],
    },
  ],
};

const OPTIONS = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [
    { id: 1, isOwn: true, name: 'دار الأسمى' },
    { id: 2, isOwn: false, name: 'دار النيل' },
    { id: 3, isOwn: false, name: 'دار الشروق' },
    { id: 4, isOwn: false, name: 'دار الفكر' },
  ],
  page: 1,
  pageSize: 100,
  totalCount: 4,
  totalPages: 1,
};

async function signIn(page: Page, permissions = ['Roles.Manage', 'Users.Manage']) {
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

async function serveApi(page: Page, posts: string[]) {
  await page.route('**/api/v1/admin/publisher-staff', (route) => {
    const request = route.request();

    if (request.method() === 'POST') {
      posts.push(request.postData() ?? '');

      return route.fulfill({ json: STAFF.items[0], status: 201 });
    }

    return route.fulfill({ json: STAFF });
  });
  await page.route('**/api/v1/admin/publishers/options**', (route) =>
    route.fulfill({ json: OPTIONS }),
  );
}

test('lists the staff with their publishers', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team/publishers');

  await expect(page.getByRole('heading', { level: 1, name: pub.title })).toBeVisible();
  await expect(page.getByText('عمر').first()).toBeVisible();
  await expect(page.getByText('دار النيل').first()).toBeVisible();
});

test('adds a staff member linked to a publisher', async ({ page }) => {
  const posts: string[] = [];

  await signIn(page);
  await serveApi(page, posts);
  await page.goto('/admin/team/publishers');
  await page.getByRole('button', { name: pub.add }).click();

  const dialog = page.getByRole('dialog');

  await dialog.getByLabel(new RegExp(messages.admin.usersPage.staff.name)).fill('سلمى');
  await dialog
    .getByLabel(new RegExp(messages.admin.usersPage.staff.email))
    .fill('salma@example.test');
  await dialog.getByLabel('دار الفكر').check();
  await dialog.getByRole('button', { name: messages.admin.usersPage.staff.submit }).click();

  await expect.poll(() => posts.length).toBe(1);
  expect(posts[0]).toContain('"publisherIds":[4]');
});

test('shows the forbidden screen without Roles.Manage', async ({ page }) => {
  await signIn(page, ['Users.View']);
  await serveApi(page, []);
  await page.goto('/admin/team/publishers');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team/publishers');
  await expect(page.getByText('عمر').first()).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
