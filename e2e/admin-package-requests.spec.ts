import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the requests, the details, the status and notes changes and the file link are answered
// by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.requestsPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

function item(over: Record<string, unknown> = {}) {
  return {
    authorName: 'سلمى أحمد',
    createdAt: '2026-10-11T10:00:00Z',
    email: 'salma.author@example.test',
    hasFile: true,
    id: 7,
    manuscriptTypeName: 'رواية',
    package: { price: 4500, section: 'سنة واحدة', title: 'الباقة الذهبية' },
    phone: '01098765432',
    status: 'New',
    workTitle: 'ليالي القاهرة',
    ...over,
  };
}

const REQUESTS = [
  item(),
  item({ authorName: 'منى سعيد', id: 8, manuscriptTypeName: 'ديوان شعر', status: 'Contacted' }),
  item({ authorName: 'هدى علي', id: 9, manuscriptTypeName: 'مجموعة قصصية', status: 'Accepted' }),
];

const DETAILS = {
  ...item(),
  adminNotes: null,
  handledBy: null,
  manuscriptTypeId: 3,
  notes: 'ملاحظة من المؤلفة',
  packageId: 10,
  synopsis: 'قصة عن القاهرة القديمة.',
  updatedAt: null,
  userId: 40,
};

const paged = (items: unknown[]) => ({
  hasNextPage: false,
  hasPreviousPage: false,
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
  totalPages: 1,
});

async function signIn(page: Page, permissions = ['PackageRequests.Manage']) {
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
        features: [{ isEnabled: true, key: 'Publishing.ManuscriptRequests' }],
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

async function serveApi(page: Page, calls: string[], items: unknown[] = REQUESTS) {
  await page.route('**/api/v1/admin/packages**', (route) =>
    route.fulfill({ json: paged([{ id: 10, title: 'الباقة الذهبية' }]) }),
  );
  await page.route('**/api/v1/admin/package-requests**', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname.endsWith('/counts')) {
      return route.fulfill({
        json: { accepted: 3, completed: 1, contacted: 2, new: 5, rejected: 4, total: 15 },
      });
    }

    if (method === 'POST' && url.pathname.endsWith('/bulk-status')) {
      calls.push(`BULK ${request.postData() ?? ''}`);

      const body = request.postDataJSON() as { ids: number[] };

      return route.fulfill({ json: { failed: [], updated: body.ids.length } });
    }

    if (method === 'PATCH') {
      calls.push(`PATCH ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({ status: 204 });
    }

    if (url.pathname.endsWith('/file')) {
      return route.fulfill({
        json: { expiresAt: '2026-10-11T10:05:00Z', url: 'https://files.example.test/m/abc' },
      });
    }

    if (/\/package-requests\/\d+$/.test(url.pathname)) return route.fulfill({ json: DETAILS });

    calls.push(`LIST ${url.search}`);

    return route.fulfill({ json: paged(items) });
  });
}

test('lists the requests and filters the status into the URL', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/publishing-requests');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('سلمى أحمد')).toBeVisible();

  await page.getByLabel(copy.filterStatus).selectOption({ label: copy.status.Contacted });
  await expect(page).toHaveURL(/status=Contacted/);
  await expect.poll(() => calls.some((call) => call.includes('status=Contacted'))).toBe(true);
});

test('moves the selected requests in one go', async ({ page }) => {
  // The selection boxes are not drawn in the card layout of narrow screens (the shared table hides them).
  test.skip((page.viewportSize()?.width ?? 0) < 760, 'cards have no selection boxes');

  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/publishing-requests');

  await page
    .getByLabel(new RegExp(`^${copy.selectRow}: `))
    .first()
    .check();
  await page.getByLabel(copy.bulk.target).selectOption({ label: copy.status.Contacted });
  await page.getByRole('button', { name: copy.bulk.apply }).click();

  await expect.poll(() => calls.some((call) => call.startsWith('BULK'))).toBe(true);
  await expect(page.getByText(copy.bulk.done.replace('{updated}', '1'))).toBeVisible();
});

test('opens the details and changes the status after a confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/publishing-requests');
  await page.getByRole('button', { name: `${copy.actions.view}: سلمى أحمد` }).click();

  const panel = page.getByRole('dialog', { name: copy.details.title });

  await expect(panel.getByText('قصة عن القاهرة القديمة.')).toBeVisible();
  await expect(panel.getByRole('button', { name: copy.transition.to.Accepted })).toHaveCount(0);
  await panel.getByRole('button', { name: copy.transition.to.Contacted }).click();

  await expect(page.getByRole('alertdialog')).toBeVisible();
  expect(calls.some((call) => call.startsWith('PATCH'))).toBe(false);

  await page.getByRole('button', { exact: true, name: copy.transition.confirm }).click();

  await expect(page.getByText(copy.transition.done)).toBeVisible();
  expect(calls.some((call) => call.includes('"status":"Contacted"'))).toBe(true);
});

test('saves the internal notes', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/publishing-requests');
  await page.getByRole('button', { name: `${copy.actions.view}: سلمى أحمد` }).click();

  const panel = page.getByRole('dialog', { name: copy.details.title });

  await panel.getByLabel(copy.notes.label).fill('تم الاتصال');
  await panel.getByRole('button', { name: copy.notes.save }).click();

  await expect(page.getByText(copy.notes.saved)).toBeVisible();
  expect(calls.some((call) => call.includes('/notes') && call.includes('تم الاتصال'))).toBe(true);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/publishing-requests');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/packages**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.route('**/api/v1/admin/package-requests**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.goto('/admin/publishing-requests');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without PackageRequests.Manage', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/publishing-requests');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/publishing-requests');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
