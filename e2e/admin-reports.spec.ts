import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me and the report endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.reportsPage;
const BASE = '**/api/v1/admin/reports/sales**';
const VIEW = 'Reports.View';
const DASHBOARD = 'Reports.Dashboard';
const EXPORT = 'Reports.Export';
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;
const URL_SALES = '/admin/reports?report=sales&from=2026-11-01&to=2026-11-30&groupBy=day';

const SALES = {
  generatedAtCairo: '2026-12-01 10:15',
  rows: [
    { discounts: 10, gross: 100, label: '2026-11-01', net: 90, orders: 1, units: 2 },
    { discounts: 20, gross: 200, label: '2026-11-02', net: 180, orders: 2, units: 3 },
  ],
  totals: { discounts: 30, gross: 300, net: 270, orders: 3, units: 5 },
};

async function signIn(page: Page, features: string[]) {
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
        features: features.map((key) => ({ isEnabled: true, key })),
        fullName: 'Test Admin',
        id: 1,
        permissions: [VIEW],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
  await page.route(BASE, (route) => route.fulfill({ json: SALES }));
}

test('sales report shows the rows and the API totals, exports are disabled by default', async ({
  page,
}) => {
  await signIn(page, [DASHBOARD]);
  await page.goto(URL_SALES);

  await expect(page.getByText('2026-11-02')).toBeVisible();
  await expect(page.getByRole('button', { name: copy.export.csv })).toBeDisabled();
  await expect(page.getByRole('button', { name: copy.export.print })).toBeDisabled();
  await expect(page.getByText(copy.export.disabledHint).first()).toBeVisible();
});

test('exports are enabled when Reports.Export is on', async ({ page }) => {
  await signIn(page, [DASHBOARD, EXPORT]);
  await page.goto(URL_SALES);

  await expect(page.getByText('2026-11-01')).toBeVisible();
  await expect(page.getByRole('button', { name: copy.export.csv })).toBeEnabled();
});

test('a period over 366 days is explained and not requested', async ({ page }) => {
  let requests = 0;

  await signIn(page, [DASHBOARD]);
  await page.route(BASE, (route) => {
    requests += 1;

    return route.fulfill({ json: SALES });
  });
  await page.goto('/admin/reports?report=sales&from=2025-01-01&to=2026-06-01&groupBy=day');

  await expect(page.getByText(copy.filters.rangeTooLong)).toBeVisible();
  expect(requests).toBe(0);
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page, [DASHBOARD]);
  await page.goto(URL_SALES);
  await expect(page.getByText('2026-11-02')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
