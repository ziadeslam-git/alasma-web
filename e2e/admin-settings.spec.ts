import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the settings and the payment methods are answered by the test. `features` stays empty
// on purpose: the settings screen is gated by Settings.Manage only, never by a flag.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.settings;
const labels: Record<string, string> = copy.labels;
const PROBLEM = 'application/problem+json';
const PENDING_HOURS = 'Order.PendingExpiryHours';
const FREE_THRESHOLD = 'Shipping.FreeThreshold';

type Json = Record<string, unknown>;

function row(key: string, value: string, type: string, version: number): Json {
  return {
    description: key,
    key,
    rowVersion: `rv-${key}-${version}`,
    updatedAt: '2026-12-01T10:00:00Z',
    value,
    valueType: type,
  };
}

function groups(over: Record<string, string> = {}, version = 1): Json[] {
  const make = (key: string, value: string, type: string) =>
    row(key, over[key] ?? value, type, version);

  return [
    { group: 'Shipping', items: [make(FREE_THRESHOLD, '0', 'Decimal')] },
    {
      group: 'Order',
      items: [
        make('Order.CustomerCancelWindowHours', '24', 'Int'),
        make('Order.LastCancelableStatus', 'Confirmed', 'String'),
        make(PENDING_HOURS, '48', 'Int'),
      ],
    },
    { group: 'Coupon', items: [make('Coupon.MaxUsesPerUserDefault', '2', 'Int')] },
    { group: 'Reservation', items: [make('Reservation.DurationDays', '3', 'Int')] },
    {
      group: 'Payment',
      items: [
        make(
          'Payment.TransferNumbers',
          JSON.stringify({ instaPay: '', vodafoneCash: '0100 000 0000' }),
          'Json',
        ),
      ],
    },
    {
      group: 'Store',
      items: [
        make(
          'Store.ContactInfo',
          JSON.stringify({ facebook: '', instagram: '', phone: '', whatsapp: '' }),
          'Json',
        ),
      ],
    },
  ];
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

async function serveSettings(page: Page, list: Json[] = groups()) {
  await page.route('**/api/v1/admin/settings', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: list });

    return route.fallback();
  });
  await page.route('**/api/v1/payment-methods', (route) => route.fulfill({ json: [] }));
}

const field = (page: Page, key: string) => page.getByLabel(labels[key] as string);
const saveButton = (page: Page) =>
  page.getByRole('button', { name: messages.admin.saveBar.save, exact: true });
const openTab = (page: Page, group: keyof typeof copy.groups) =>
  page.getByRole('tab', { name: copy.groups[group] }).click();

test.describe('admin store settings', () => {
  test('edits two tabs and saves them with ONE call carrying each rowVersion', async ({ page }) => {
    await signIn(page, ['Settings.Manage']);
    await serveSettings(page);

    const bodies: Json[] = [];

    await page.route('**/api/v1/admin/settings', async (route) => {
      if (route.request().method() !== 'PUT') return route.fallback();

      bodies.push(route.request().postDataJSON() as Json);

      return route.fulfill({ json: groups({ [FREE_THRESHOLD]: '250', [PENDING_HOURS]: '72' }, 2) });
    });
    await page.goto('/admin/settings');

    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();
    await field(page, FREE_THRESHOLD).fill('250');
    await openTab(page, 'Order');
    await field(page, PENDING_HOURS).fill('72');
    await expect(page.getByText(copy.pending.replace('{count}', '2'))).toBeVisible();
    await saveButton(page).click();

    await expect(page.getByRole('region', { name: messages.admin.saveBar.label })).toHaveCount(0);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toEqual({
      settings: [
        { key: FREE_THRESHOLD, rowVersion: `rv-${FREE_THRESHOLD}-1`, value: '250' },
        { key: PENDING_HOURS, rowVersion: `rv-${PENDING_HOURS}-1`, value: '72' },
      ],
    });
    await expect(field(page, PENDING_HOURS)).toHaveValue('72');
  });

  test('shows the conflict dialog on a 409 and loads the server copy', async ({ page }) => {
    await signIn(page, ['Settings.Manage']);

    let reads = 0;

    await page.route('**/api/v1/admin/settings', (route) => {
      if (route.request().method() === 'PUT') {
        return route.fulfill({
          contentType: PROBLEM,
          json: { code: 'settings_conflict', status: 409, title: 'x', type: 'about:blank' },
          status: 409,
        });
      }

      reads += 1;

      return route.fulfill({
        json: reads === 1 ? groups() : groups({ [FREE_THRESHOLD]: '900' }, 5),
      });
    });
    await page.route('**/api/v1/payment-methods', (route) => route.fulfill({ json: [] }));
    await page.goto('/admin/settings');

    await field(page, FREE_THRESHOLD).fill('300');
    await saveButton(page).click();

    const dialog = page.getByRole('alertdialog');

    await expect(dialog).toContainText('300');
    await expect(dialog).toContainText('900');
    await dialog.getByRole('button', { name: messages.admin.conflict.loadServer }).click();
    await expect(dialog).toHaveCount(0);
    await expect(field(page, FREE_THRESHOLD)).toHaveValue('900');
  });

  test('refuses a value outside the limits and sends nothing', async ({ page }) => {
    await signIn(page, ['Settings.Manage']);
    await serveSettings(page);

    let puts = 0;

    await page.route('**/api/v1/admin/settings', (route) => {
      if (route.request().method() !== 'PUT') return route.fallback();

      puts += 1;

      return route.fulfill({ json: groups() });
    });
    await page.goto('/admin/settings');
    await openTab(page, 'Order');
    await field(page, 'Order.CustomerCancelWindowHours').fill('169');

    await expect(
      page.getByText(copy.issues.integer.replace('{min}', '1').replace('{max}', '168')),
    ).toBeVisible();
    await saveButton(page).click();
    expect(puts).toBe(0);
  });

  test('keeps the save bar above the bottom bar on a phone', async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await signIn(page, ['Settings.Manage']);
    await serveSettings(page);
    await page.goto('/admin/settings');
    await field(page, FREE_THRESHOLD).fill('250');

    const save = await saveButton(page).boundingBox();
    const bottomBar = await page
      .getByRole('navigation', { name: messages.admin.shell.bottomNav })
      .boundingBox();

    expect(save).not.toBeNull();
    expect(bottomBar).not.toBeNull();
    expect((save?.y ?? 0) + (save?.height ?? 0)).toBeLessThanOrEqual(bottomBar?.y ?? 0);
    expect(save?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('shows the 403 screen without Settings.Manage', async ({ page }) => {
    await signIn(page, ['Orders.View']);
    await page.goto('/admin/settings');

    await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
    await expect(page.getByRole('tab')).toHaveCount(0);
  });

  test('has no horizontal overflow', async ({ page }) => {
    await signIn(page, ['Settings.Manage']);
    await serveSettings(page);
    await page.goto('/admin/settings');
    await expect(page.getByRole('heading', { name: copy.title })).toBeVisible();
    await openTab(page, 'Payment');
    await expect(page.getByLabel(copy.subFields.vodafoneCash)).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
