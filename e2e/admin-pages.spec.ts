import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the pages are answered by the test. `features` stays empty on purpose: the
// screen is gated by Pages.Manage only, never by the Cms.StaticPages flag.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.pages;
const rich = messages.admin.form.rich;
const PRIVACY = 'privacy-policy';
const TERMS = 'terms';
const OLD_AT = '2026-10-02T09:30:00Z';

type Json = Record<string, unknown>;

const LIST: Json[] = [
  { key: PRIVACY, title: 'Privacy policy', updatedAt: OLD_AT },
  { key: TERMS, title: 'Terms and conditions', updatedAt: OLD_AT },
];

const stored = (key: string, title: string, body: string, updatedAt = OLD_AT): Json => ({
  body,
  key,
  title,
  updatedAt,
});

async function signIn(page: Page, permissions: string[]) {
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
        email: 'admin@example.test',
        emailConfirmed: true,
        features: [],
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

async function servePages(page: Page) {
  await page.route('**/api/v1/admin/pages', (route) => route.fulfill({ json: LIST }));
  await page.route('**/api/v1/admin/pages/*', (route) => {
    if (route.request().method() !== 'GET') return route.fallback();

    const key = route.request().url().split('/').pop();

    return route.fulfill({
      json:
        key === TERMS
          ? stored(TERMS, 'Terms and conditions', '<p>terms</p>')
          : stored(PRIVACY, 'Privacy policy', '<p>old text</p>'),
    });
  });
}

const saveButton = (page: Page) =>
  page.getByRole('button', { name: messages.admin.saveBar.save, exact: true });

test.describe('admin static pages', () => {
  test('edits a page, saves it and shows the text the server stored', async ({ page }) => {
    await signIn(page, ['Pages.Manage']);
    await servePages(page);

    const bodies: Json[] = [];

    await page.route('**/api/v1/admin/pages/privacy-policy', async (route) => {
      if (route.request().method() !== 'PUT') return route.fallback();

      bodies.push(route.request().postDataJSON() as Json);

      return route.fulfill({
        json: stored(PRIVACY, 'Privacy policy', '<p>clean text</p>', '2026-12-01T09:30:00Z'),
      });
    });
    await page.goto('/admin/pages');

    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();
    await expect(page.getByText('Terms and conditions').first()).toBeVisible();
    await page.locator('textarea').fill('<p>new text</p><script>alert(1)</script>');
    await saveButton(page).click();

    await expect(page.getByText(copy.sanitizedChanged)).toBeVisible();
    expect(bodies).toEqual([
      { body: '<p>new text</p><script>alert(1)</script>', title: 'Privacy policy' },
    ]);
    await expect(page.locator('textarea')).toHaveValue('<p>clean text</p>');
    await expect(page.getByRole('region', { name: messages.admin.saveBar.label })).toHaveCount(0);
  });

  test('shows the preview without the script and without an inline handler', async ({ page }) => {
    await signIn(page, ['Pages.Manage']);
    await servePages(page);
    await page.goto('/admin/pages');
    await page
      .locator('textarea')
      .fill(
        '<p>visible</p><script>window.hacked = 1</script><img src="x" onerror="window.hacked = 1">',
      );
    await page.getByRole('button', { name: rich.preview }).click();

    const preview = page.getByRole('region', { name: rich.previewLabel });

    await expect(preview.getByText('visible')).toBeVisible();
    await expect(preview.locator('script')).toHaveCount(0);
    await expect(preview.locator('[onerror]')).toHaveCount(0);
    expect(
      await page.evaluate(() => (window as unknown as { hacked?: number }).hacked),
    ).toBeUndefined();
  });

  test('asks before switching pages with unsaved edits', async ({ page }) => {
    await signIn(page, ['Pages.Manage']);
    await servePages(page);
    await page.goto('/admin/pages');
    await page.locator('textarea').fill('<p>edited</p>');
    await page.getByRole('button', { name: `${copy.edit}: Terms and conditions` }).click();

    await expect(page.getByText(copy.discardTitle)).toBeVisible();
    await page.getByRole('button', { name: copy.discardConfirm }).click();
    await expect(page.locator('textarea')).toHaveValue('<p>terms</p>');
  });

  test('keeps the save bar above the bottom bar on a phone', async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await signIn(page, ['Pages.Manage']);
    await servePages(page);
    await page.goto('/admin/pages');
    await page.locator('textarea').fill('<p>edited</p>');

    const save = await saveButton(page).boundingBox();
    const bottomBar = await page
      .getByRole('navigation', { name: messages.admin.shell.bottomNav })
      .boundingBox();

    expect(save).not.toBeNull();
    expect(bottomBar).not.toBeNull();
    expect((save?.y ?? 0) + (save?.height ?? 0)).toBeLessThanOrEqual(bottomBar?.y ?? 0);
  });

  test('shows the 403 screen without Pages.Manage', async ({ page }) => {
    await signIn(page, ['Orders.View']);
    await page.goto('/admin/pages');

    await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(0);
  });

  test('has no horizontal overflow', async ({ page }) => {
    await signIn(page, ['Pages.Manage']);
    await servePages(page);
    await page.goto('/admin/pages');
    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
