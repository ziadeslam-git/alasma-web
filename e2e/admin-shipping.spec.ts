import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the shipping endpoints are answered by the test. `features` stays empty on purpose:
// the zones screen is gated by Shipping.Manage only, never by a flag.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.shipping;
const PROBLEM = 'application/problem+json';

type Json = Record<string, unknown>;

function zone(id: number, over: Json = {}): Json {
  return {
    effectiveFreeShippingThreshold: 500,
    estimatedDays: 2,
    freeShippingThreshold: null,
    id,
    isActive: true,
    nameAr: `محافظة ${id}`,
    nameEn: `Zone ${id}`,
    shippingPrice: 50,
    updatedAt: null,
    ...over,
  };
}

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

async function serveZones(page: Page, zones: Json[]) {
  await page.route('**/api/v1/admin/shipping/zones', (route) => route.fulfill({ json: zones }));
}

const priceBox = (page: Page, id: number) =>
  page.getByRole('textbox', { name: `${copy.columns.price} محافظة ${id}` });
const saveButton = (page: Page) =>
  page.getByRole('button', { name: messages.admin.saveBar.save, exact: true });

test.describe('admin shipping zones', () => {
  test('edits two governorates and saves them with ONE bulk call', async ({ page }) => {
    await signIn(page, ['Shipping.Manage']);
    await serveZones(page, [zone(1), zone(2), zone(3, { isActive: false })]);

    const bodies: Json[] = [];

    await page.route('**/api/v1/admin/shipping/zones/bulk', async (route) => {
      bodies.push(route.request().postDataJSON() as Json);
      await route.fulfill({
        json: [zone(1, { shippingPrice: 70 }), zone(2, { estimatedDays: 5 })],
      });
    });
    await page.goto('/admin/shipping/zones');

    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();
    await expect(page.getByText(copy.notice)).toBeVisible();
    await expect(
      page.getByRole('switch', { name: copy.toggleLabel.replace('{name}', 'محافظة 3') }),
    ).not.toBeChecked();

    await priceBox(page, 1).fill('70');
    await page.getByRole('textbox', { name: `${copy.columns.days} محافظة 2` }).fill('5');
    await expect(page.getByText(copy.pending.replace('{count}', '2'))).toBeVisible();
    await saveButton(page).click();

    await expect(page.getByRole('region', { name: messages.admin.saveBar.label })).toHaveCount(0);
    expect(bodies).toHaveLength(1);
    expect((bodies[0]?.zones as Json[]).map((item) => item.id)).toEqual([1, 2]);
    await expect(priceBox(page, 1)).toHaveValue('70');
  });

  test('keeps the edits when the bulk call fails', async ({ page }) => {
    await signIn(page, ['Shipping.Manage']);
    await serveZones(page, [zone(1)]);
    await page.route('**/api/v1/admin/shipping/zones/bulk', (route) =>
      route.fulfill({
        contentType: PROBLEM,
        json: { status: 500, title: 'x', type: 'about:blank' },
        status: 500,
      }),
    );
    await page.goto('/admin/shipping/zones');

    await priceBox(page, 1).fill('88');
    await saveButton(page).click();

    await expect(page.getByRole('alert').filter({ hasText: copy.saveFailed })).toBeVisible();
    await expect(priceBox(page, 1)).toHaveValue('88');
    await expect(saveButton(page)).toBeVisible();
  });

  test('rejects a negative price and blocks the save', async ({ page }) => {
    await signIn(page, ['Shipping.Manage']);
    await serveZones(page, [zone(1)]);

    let calls = 0;

    await page.route('**/api/v1/admin/shipping/zones/bulk', (route) => {
      calls += 1;

      return route.fulfill({ json: [] });
    });
    await page.goto('/admin/shipping/zones');

    await priceBox(page, 1).fill('-5');
    await expect(page.getByText(copy.priceInvalid)).toBeVisible();
    await saveButton(page).click();
    expect(calls).toBe(0);
  });

  test('asks before stopping shipping to a governorate', async ({ page }) => {
    await signIn(page, ['Shipping.Manage']);
    await serveZones(page, [zone(1)]);
    await page.goto('/admin/shipping/zones');

    const toggle = page.getByRole('switch', {
      name: copy.toggleLabel.replace('{name}', 'محافظة 1'),
    });

    await toggle.click();

    const dialog = page.getByRole('alertdialog');

    await expect(dialog).toContainText(copy.deactivateTitle.replace('{name}', 'محافظة 1'));
    await dialog.getByRole('button', { name: messages.admin.confirm.cancel }).click();
    await expect(toggle).toBeChecked();

    await toggle.click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: copy.deactivateConfirm })
      .click();
    await expect(toggle).not.toBeChecked();
    await expect(saveButton(page)).toBeVisible();
  });

  test('shows the 403 screen without Shipping.Manage', async ({ page }) => {
    await signIn(page, ['Orders.View']);
    await page.goto('/admin/shipping/zones');

    await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);
  });

  test('keeps the save bar above the bottom bar on a phone', async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await signIn(page, ['Shipping.Manage']);
    await serveZones(page, [zone(1), zone(2)]);
    await page.goto('/admin/shipping/zones');
    await priceBox(page, 1).fill('70');

    const save = await saveButton(page).boundingBox();
    const bottomBar = await page
      .getByRole('navigation', { name: messages.admin.shell.bottomNav })
      .boundingBox();

    expect(save).not.toBeNull();
    expect(bottomBar).not.toBeNull();
    expect((save?.y ?? 0) + (save?.height ?? 0)).toBeLessThanOrEqual(bottomBar?.y ?? 0);
    expect(save?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('has no horizontal overflow', async ({ page }) => {
    await signIn(page, ['Shipping.Manage']);
    await serveZones(
      page,
      Array.from({ length: 6 }, (_, index) => zone(index + 1)),
    );
    await page.goto('/admin/shipping/zones');
    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
