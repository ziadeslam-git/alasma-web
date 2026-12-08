import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the search answer are given by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.search;
const shell = messages.admin.shell;

const RESULT = {
  authors: [{ id: 3, name: 'Sample Author' }],
  books: [
    {
      coverImageUrl: null,
      id: 5,
      isbn: '9780000000005',
      slug: 'sample-book',
      status: 'Published',
      title: 'Sample Book',
    },
  ],
  customers: [],
  orders: [],
};

async function signIn(page: Page) {
  await page
    .context()
    .addCookies([{ name: HINT_COOKIE, value: '1', url: 'http://localhost:3100' }]);
  await page.route('**/api/v1/admin/**', (route) =>
    route.fulfill({ json: { items: [], page: 1, pageSize: 25, totalCount: 0, totalPages: 1 } }),
  );
  await page.route('**/api/v1/admin/search?**', (route) => route.fulfill({ json: RESULT }));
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
        email: 'admin@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test Admin',
        id: 1,
        permissions: ['Books.Edit', 'Authors.Manage', 'Settings.Manage'],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['SuperAdmin'],
      },
    }),
  );
}

test.describe('admin global search', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/menu');
  });

  test('opens from the top bar, finds a book, passes axe and closes with Escape', async ({
    page,
  }) => {
    await page.getByRole('button', { name: shell.search, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: copy.title });

    await dialog.getByRole('searchbox').fill('Sample');
    await expect(dialog.getByRole('link', { name: /Sample Book/ })).toBeVisible();

    const results = await new AxeBuilder({ page }).include('dialog[open]').analyze();
    expect(results.violations).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('opens with Ctrl+K and Enter follows the first result', async ({ page }) => {
    await expect(page.getByRole('button', { name: shell.search, exact: true })).toBeVisible();
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: copy.title });

    await dialog.getByRole('searchbox').fill('Sample');
    await expect(dialog.getByRole('link', { name: /Sample Book/ })).toBeVisible();
    await dialog.getByRole('searchbox').press('Enter');

    await expect(page).toHaveURL(/\/admin\/books\/5$/);
  });
});
