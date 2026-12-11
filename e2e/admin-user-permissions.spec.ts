import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, /me, the account, the catalog, its permissions and the changes are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.permissionsPage;
const user = copy.user;
const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844;

const CATALOG = [
  {
    descriptionAr: 'عرض الطلبات',
    group: 'الطلبات',
    isGrantable: true,
    isSensitive: false,
    key: 'Orders.View',
    nameAr: 'عرض الطلبات',
  },
  {
    descriptionAr: 'قبول أو رفض إيصالات التحويل',
    group: 'المدفوعات',
    isGrantable: true,
    isSensitive: true,
    key: 'Payments.Review',
    nameAr: 'مراجعة المدفوعات',
  },
  {
    descriptionAr: 'التحكم في صلاحيات الأدمن',
    group: 'الإعدادات',
    isGrantable: false,
    isSensitive: true,
    key: 'Roles.Manage',
    nameAr: 'إدارة الأدوار والصلاحيات',
  },
];

const PERMISSIONS = [
  { blockedByFeature: false, enabled: true, fromRole: true, key: 'Orders.View', override: null },
  {
    blockedByFeature: false,
    enabled: true,
    fromRole: false,
    key: 'Payments.Review',
    override: true,
  },
  { blockedByFeature: false, enabled: false, fromRole: false, key: 'Roles.Manage', override: null },
];

const ACCOUNT = {
  createdAt: '2026-10-12T10:00:00Z',
  email: 'huda@example.test',
  emailConfirmed: true,
  id: 5,
  isActive: true,
  lastLoginAt: null,
  name: 'هدى',
  orders: { count: 0, recent: [], total: 0 },
  phone: null,
  role: 'Admin',
};

const HISTORY = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [
    {
      action: 'Update',
      createdAt: '2026-12-10T10:00:00Z',
      entity: 'UserPermissionOverride',
      entityId: '5',
      id: 1,
      ip: '10.0.0.7',
      userId: 1,
      userName: 'المالك',
      userRole: 'SuperAdmin',
    },
  ],
  page: 1,
  pageSize: 20,
  totalCount: 1,
  totalPages: 1,
};

async function signIn(page: Page, permissions = ['Roles.Manage', 'Audit.View']) {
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

async function serveApi(page: Page, calls: string[]) {
  await page.route('**/api/v1/admin/users/5', (route) => route.fulfill({ json: ACCOUNT }));
  await page.route('**/api/v1/admin/permissions/catalog', (route) =>
    route.fulfill({ json: CATALOG }),
  );
  await page.route('**/api/v1/admin/audit-logs**', (route) => route.fulfill({ json: HISTORY }));
  await page.route('**/api/v1/admin/users/5/permissions**', (route) => {
    const request = route.request();

    if (request.method() === 'PATCH') {
      const url = new URL(request.url());

      calls.push(`PATCH ${url.pathname} ${request.postData() ?? ''}`);

      return route.fulfill({
        json: { ...PERMISSIONS[0], enabled: false, override: false },
      });
    }

    return route.fulfill({ json: { permissions: PERMISSIONS, role: 'Admin', userId: 5 } });
  });
}

test('shows the account, where each permission comes from, and the history', async ({ page }) => {
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team/5');

  await expect(page.getByRole('heading', { level: 1, name: /هدى/ })).toBeVisible();
  await expect(page.getByText(user.source.granted)).toBeVisible();
  await expect(page.getByText(user.historyTitle)).toBeVisible();
});

test('switches one permission off for the account', async ({ page }) => {
  const calls: string[] = [];

  await signIn(page);
  await serveApi(page, calls);
  await page.goto('/admin/team/5');
  await page.getByRole('switch', { name: 'السماح بـ عرض الطلبات' }).click();

  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toContain('/permissions/Orders.View');
  expect(calls[0]).toContain('"enabled":false');
});

test('says an account that is not an Admin cannot be managed, with no retry', async ({ page }) => {
  await signIn(page);
  await page.route('**/api/v1/admin/users/5', (route) => route.fulfill({ json: ACCOUNT }));
  await page.route('**/api/v1/admin/permissions/catalog', (route) =>
    route.fulfill({ json: CATALOG }),
  );
  await page.route('**/api/v1/admin/users/5/permissions', (route) =>
    route.fulfill({
      contentType: 'application/problem+json',
      json: { code: 'roles_role_not_manageable', status: 403, title: 'x' },
      status: 403,
    }),
  );
  await page.goto('/admin/team/5');

  await expect(
    page.getByText(messages.apiErrors.adminCodes.roles_role_not_manageable),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: messages.admin.table.retry })).toHaveCount(0);
});

test('shows the forbidden screen without Roles.Manage', async ({ page }) => {
  await signIn(page, ['Users.View']);
  await serveApi(page, []);
  await page.goto('/admin/team/5');

  await expect(page.getByText(messages.admin.forbidden.title)).toBeVisible();
});

test('the page does not scroll sideways at 390px', async ({ page }) => {
  await page.setViewportSize({ height: MOBILE_HEIGHT, width: MOBILE_WIDTH });
  await signIn(page);
  await serveApi(page, []);
  await page.goto('/admin/team/5');
  await expect(page.getByRole('heading', { level: 1, name: /هدى/ })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});
