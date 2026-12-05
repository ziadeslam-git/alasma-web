import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the sections, the packages, the items and the changes are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.packagesPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const SECTIONS = [
  {
    displayOrder: 1,
    durationMonths: 12,
    id: 1,
    isActive: true,
    name: 'سنة واحدة',
    packageCount: 2,
  },
  {
    displayOrder: 2,
    durationMonths: 36,
    id: 2,
    isActive: true,
    name: 'ثلاث سنوات',
    packageCount: 0,
  },
];

function pack(over: Record<string, unknown> = {}) {
  return {
    badgeText: null,
    displayOrder: 1,
    durationText: 'سنة',
    id: 10,
    isActive: true,
    itemCount: 4,
    price: 4500,
    priceNote: null,
    sectionId: 1,
    sectionName: 'سنة واحدة',
    title: 'الباقة الذهبية',
    ...over,
  };
}

const PACKS = [pack(), pack({ id: 11, price: null, priceNote: 'تواصل معنا', title: 'باقة مخصصة' })];

const DETAILS = {
  authorBoxText: '',
  authorBoxTitle: '',
  badgeText: null,
  ctaText: '',
  displayOrder: 1,
  durationText: 'سنة',
  id: 10,
  intro: '',
  isActive: true,
  items: [
    { description: null, displayOrder: 1, id: 21, title: 'ميزة أولى', type: 'Feature' },
    { description: null, displayOrder: 2, id: 22, title: 'ميزة ثانية', type: 'Feature' },
  ],
  price: 4500,
  priceNote: null,
  sectionId: 1,
  sectionName: 'سنة واحدة',
  title: 'الباقة الذهبية',
};

async function signIn(page: Page, permissions = ['Packages.Manage']) {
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
        features: [{ isEnabled: true, key: 'Publishing.Packages' }],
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

async function serveApi(page: Page, calls: string[], packs: unknown[] = PACKS) {
  await page.route('**/api/v1/admin/package-sections**', (route) =>
    route.fulfill({ json: SECTIONS }),
  );
  await page.route('**/api/v1/admin/manuscript-types**', (route) =>
    route.fulfill({ json: [{ displayOrder: 1, id: 7, isActive: true, name: 'رواية' }] }),
  );
  await page.route('**/api/v1/admin/packages**', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (method !== 'GET') calls.push(`${method} ${url.pathname} ${request.postData() ?? ''}`);

    if (method === 'POST' && url.pathname.endsWith('/duplicate')) {
      return route.fulfill({ json: { ...DETAILS, id: 99, isActive: false }, status: 201 });
    }

    if (method !== 'GET') return route.fulfill({ status: 204 });

    if (/\/packages\/\d+$/.test(url.pathname)) return route.fulfill({ json: DETAILS });

    return route.fulfill({
      json: { items: packs, page: 1, pageSize: 100, totalCount: packs.length, totalPages: 1 },
    });
  });
}

test('lists the packages grouped by section', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/packages');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('الباقة الذهبية')).toBeVisible();
  await expect(page.getByText('تواصل معنا')).toBeVisible();

  await expect(page.getByRole('region', { name: 'ثلاث سنوات' })).toBeVisible();
});

test('duplicates a package and reorders the items of one type', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/packages');
  await page.getByRole('button', { name: `${copy.card.duplicate}: الباقة الذهبية` }).click();

  await expect(page.getByText(copy.card.copyKept)).toBeVisible();
  expect(calls.some((call) => call.startsWith('POST') && call.includes('/10/duplicate'))).toBe(
    true,
  );

  await page.getByRole('button', { name: `${copy.card.edit}: الباقة الذهبية` }).click();
  await page.getByRole('button', { name: `${copy.items.later}: ميزة أولى` }).click();

  await expect
    .poll(() =>
      calls.some((call) => call.includes('"itemIds":[22,21]') && call.includes('Feature')),
    )
    .toBe(true);
});

test('opens the sections and the manuscript types from the sub-nav pills', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/packages');
  await page.getByRole('button', { name: copy.views.sections }).click();

  await expect(page).toHaveURL(/view=sections/);
  await expect(page.getByText('ثلاث سنوات', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: copy.views.types }).click();
  await expect(page.getByText('رواية')).toBeVisible();
});

test('shows the empty state of a section', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/packages');

  await expect(page.getByText(copy.empty).first()).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/package-sections**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.route('**/api/v1/admin/packages**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.goto('/admin/packages');

  await expect(page.getByRole('button', { name: copy.common.retry })).toBeVisible();
});

test('shows the forbidden screen without Packages.Manage', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/packages');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/packages');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
