import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// Task 37: the public header shows a dashboard link (and the phone menu a row) only to staff. No real API: the session
// and /me are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
// Up to 1000px the header actions are hidden and the menu sheet carries the link.
const PHONE_MAX_WIDTH = 1000;
const link = messages.account.dashboard;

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
        email: 'user@example.test',
        emailConfirmed: true,
        features: [],
        fullName: 'Test User',
        id: 1,
        permissions: [],
        phone: null,
        preferredLanguage: 'ar',
        roles,
      },
    }),
  );
}

// The phone shows the account tile and the menu rows inside the sheet; wider screens show the icon in the header.
async function dashboardLink(page: Page) {
  const isPhone = (page.viewportSize()?.width ?? 0) <= PHONE_MAX_WIDTH;
  if (isPhone) {
    await page.getByRole('button', { name: messages.site.header.menu }).click();
    return page.getByRole('dialog').getByRole('link', { name: link });
  }
  return page.getByRole('banner').getByRole('link', { name: link });
}

for (const role of ['SuperAdmin', 'Admin']) {
  test(`a ${role} sees the dashboard link and it opens /admin`, async ({ page }) => {
    await signIn(page, [role]);
    await page.goto('/zz-no-such-page');
    const target = await dashboardLink(page);
    await expect(target).toHaveAttribute('href', '/admin');
  });
}

test('a customer sees no dashboard link', async ({ page }) => {
  await signIn(page, ['Customer']);
  await page.goto('/zz-no-such-page');
  await expect(
    page
      .getByRole('button', { name: 'Test User' })
      .or(page.getByRole('button', { name: messages.site.header.menu }))
      .first(),
  ).toBeVisible();
  await page.waitForTimeout(800);
  const phone = (page.viewportSize()?.width ?? 0) <= PHONE_MAX_WIDTH;
  if (phone) await page.getByRole('button', { name: messages.site.header.menu }).click();
  await expect(page.getByRole('link', { name: link })).toHaveCount(0);
});

test('a visitor sees no dashboard link', async ({ page }) => {
  await page.goto('/zz-no-such-page');
  await expect(page.getByRole('link', { name: link })).toHaveCount(0);
});
