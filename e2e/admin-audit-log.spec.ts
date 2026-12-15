import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, both logs and the retry are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.auditPage;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const AUDIT = [
  {
    action: 'StatusChange',
    createdAt: '2026-10-11T10:00:00Z',
    entity: 'Order',
    entityId: '20397',
    id: 1,
    ip: '10.0.0.7',
    userId: 1,
    userName: 'المالك',
    userRole: 'SuperAdmin',
  },
  {
    action: 'Update',
    createdAt: '2026-10-10T10:00:00Z',
    entity: 'Book',
    entityId: '12',
    id: 2,
    ip: null,
    userId: 2,
    userName: 'أدمن',
    userRole: 'Admin',
  },
];

const EMAILS = [
  {
    attempts: 3,
    canRetry: true,
    createdAt: '2026-10-11T10:00:00Z',
    email: 'a***@gmail.com',
    error: 'SMTP timeout',
    id: 5,
    sentAt: null,
    status: 'Failed',
    type: 'OrderConfirmed',
  },
  {
    attempts: 1,
    canRetry: false,
    createdAt: '2026-10-10T10:00:00Z',
    email: 'm***@example.test',
    error: null,
    id: 6,
    sentAt: '2026-10-10T10:01:00Z',
    status: 'Sent',
    type: 'Welcome',
  },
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

async function signIn(page: Page, permissions = ['Audit.View']) {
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

async function serveApi(page: Page, calls: string[], audit: unknown[] = AUDIT, emails = EMAILS) {
  await page.route('**/api/v1/admin/staff/options', (route) =>
    route.fulfill({ json: { items: [{ id: 7, name: 'موظف المراجعة', role: 'SuperAdmin' }] } }),
  );
  await page.route('**/api/v1/admin/audit-logs**', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/export')) {
      calls.push(`EXPORT ${url.search}`);

      return route.fulfill({
        body: 'id',
        headers: { 'content-disposition': 'attachment; filename="audit-log-2026-12-10.csv"' },
      });
    }

    calls.push(`AUDIT ${url.search}`);

    return route.fulfill({ json: paged(audit) });
  });
  await page.route('**/api/v1/admin/notifications-log**', (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (request.method() === 'POST') {
      calls.push(`POST ${url.pathname}`);

      return route.fulfill({ status: 202 });
    }

    calls.push(`EMAILS ${url.search}`);

    return route.fulfill({ json: paged(emails) });
  });
}

test('lists the audit log and filters the action into the URL', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/audit-log');

  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
  await expect(page.getByText('المالك').first()).toBeVisible();

  await page.getByLabel(copy.filterAction).selectOption({ label: copy.actions.Update });
  await expect(page).toHaveURL(/action=Update/);
  await expect.poll(() => calls.some((call) => call.includes('action=Update'))).toBe(true);
});

test('searches, filters by staff member and exports after a confirmation', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/audit-log');
  await page.getByLabel(copy.searchLabel).fill('Order');
  await expect(page).toHaveURL(/q=Order/);
  await page.getByLabel(copy.filterUser).selectOption({ label: 'موظف المراجعة' });
  await expect(page).toHaveURL(/userId=7/);
  await page.getByRole('button', { name: copy.export }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: copy.exportConfirm }).click();

  await expect
    .poll(() => calls.find((call) => call.startsWith('EXPORT')) ?? '')
    .toMatch(/q=Order.*userId=7|userId=7.*q=Order/);
});

test('opens the old and new values of a row', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.route('**/api/v1/admin/audit-logs/1', (route) =>
    route.fulfill({
      json: {
        ...AUDIT[0],
        changes: [
          { field: 'Status', newValue: 'Shipped', oldValue: 'Paid' },
          { field: 'AdminNote', newValue: null, oldValue: 'تم الاتصال بالعميل' },
        ],
      },
    }),
  );
  await page.goto('/admin/audit-log');

  await page
    .getByRole('button', { name: new RegExp(copy.audit.detailsFor) })
    .first()
    .click();

  const dialog = page.getByRole('dialog');

  await expect(dialog.getByText('Shipped')).toBeVisible();
  await expect(dialog.getByText('Paid')).toBeVisible();
});

test('switches to the email log and retries a failed email after a confirmation', async ({
  page,
}) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/audit-log');
  await page.getByLabel(copy.viewLabel, { exact: true }).selectOption({ label: copy.views.emails });
  await expect(page).toHaveURL(/view=emails/);
  await expect(page.getByText('a***@gmail.com').first()).toBeVisible();

  await page
    .getByRole('button', { name: new RegExp(copy.emails.retryFor) })
    .first()
    .click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  expect(calls.some((call) => call.startsWith('POST'))).toBe(false);

  await page.getByRole('button', { exact: true, name: copy.emails.retryConfirm }).click();

  await expect(page.getByText(copy.emails.queued)).toBeVisible();
  expect(calls.some((call) => call.startsWith('POST') && call.endsWith('/5/retry'))).toBe(true);
});

test('shows the empty state', async ({ page }) => {
  await signIn(page);
  await serveApi(page, [], []);
  await page.goto('/admin/audit-log');

  await expect(page.getByText(messages.admin.table.emptyTitle)).toBeVisible();
});

test('shows the error state with a retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/audit-logs**', (route) =>
    route.fulfill({ json: {}, status: 500 }),
  );
  await page.goto('/admin/audit-log');

  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toBeVisible();
});

test('shows the forbidden screen without Audit.View', async ({ page }) => {
  await signIn(page, ['Reports.Export']);
  await serveApi(page, []);
  await page.goto('/admin/audit-log');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/audit-log');
  await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
