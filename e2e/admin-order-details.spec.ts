import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the list and the order are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.orderDetails;
const ORDER_ID = 'o-1';
const ROW_VERSION = 'AAAAAAAAB9E=';
const NEXT_VERSION = 'AAAAAAAAB9I=';
const FULL_ACCESS = ['Orders.View', 'Orders.ChangeStatus', 'Orders.Cancel'];

const ORDER = {
  address: {
    addressLine: '12 شارع الحرية',
    city: 'سموحة',
    governorateName: 'الإسكندرية',
    landmark: null,
    phone: '01012345678',
    recipientName: 'أحمد محمد',
    shippingZoneId: 2,
  },
  adminNotes: null,
  allowedActions: ['confirm', 'cancel'],
  cancelReason: null,
  createdAt: '2026-10-12T10:42:00Z',
  customerNotes: null,
  expiresAt: null,
  id: ORDER_ID,
  items: [
    {
      bookId: 1,
      bundleId: null,
      components: [],
      discountPercent: 0,
      finalUnitPrice: 120,
      isbn: '9780000000001',
      lineTotal: 120,
      quantity: 1,
      title: 'ظلال الحكاية',
      type: 'Book',
      unitPrice: 120,
    },
  ],
  itemsCount: 1,
  openAlertsCount: 0,
  orderNumber: 'AS-20418',
  paymentMethod: 'CashOnDelivery',
  payments: [],
  pricing: { couponCode: null, couponDiscount: 0, shippingFee: 40, subtotal: 120, total: 160 },
  requiresManualRefund: false,
  rowVersion: ROW_VERSION,
  shipment: null,
  status: 'PendingPayment',
  timeline: [{ at: '2026-10-12T10:42:00Z', status: 'PendingPayment' }],
};

const LIST_ROW = {
  createdAt: '2026-10-12T10:00:00Z',
  expiresAt: null,
  governorate: 'الإسكندرية',
  itemsCount: 1,
  orderId: ORDER_ID,
  orderNumber: 'AS-20418',
  paymentMethod: 'CashOnDelivery',
  phone: '01012345678',
  recipientName: 'أحمد محمد',
  status: 'PendingPayment',
  total: 160,
};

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
  await page.route('**/api/v1/shipping/zones', (route) => route.fulfill({ json: [] }));
}

async function mockOrder(page: Page, order: object = ORDER, status = 200) {
  await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) =>
    status === 200
      ? route.fulfill({ json: order })
      : route.fulfill({
          contentType: 'application/problem+json',
          json: { code: 'forbidden', status, title: 'x', type: 'about:blank' },
          status,
        }),
  );
}

const statusPanel = (page: Page) => page.getByRole('region', { name: copy.status.title });

test.describe('admin order details', () => {
  test('opens from the list and shows the order the API sent', async ({ page }) => {
    await signIn(page, FULL_ACCESS);
    await mockOrder(page);
    await page.route('**/api/v1/admin/orders?**', (route) =>
      route.fulfill({
        json: {
          hasNextPage: false,
          hasPreviousPage: false,
          items: [LIST_ROW],
          page: 1,
          pageSize: 25,
          totalCount: 1,
          totalPages: 1,
        },
      }),
    );
    await page.goto('/admin/orders');
    await page.locator(`a[href="/admin/orders?order=${ORDER_ID}"]`).first().click();

    // The order opens as a floating sheet over the list: the list stays, the URL carries ?order=.
    await expect(page).toHaveURL(new RegExp(`/admin/orders\\?order=${ORDER_ID}$`));
    const sheet = page.getByRole('dialog');

    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('heading', { level: 1 })).toContainText('AS-20418');
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/admin\/orders$/);
    await page.goto(`/admin/orders/${ORDER_ID}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AS-20418');
    await expect(page.getByText('ظلال الحكاية').first()).toBeVisible();
    await expect(page.getByText('أحمد محمد').first()).toBeVisible();
  });

  test('confirms through a dialog and then shows the next action', async ({ page }) => {
    await signIn(page, FULL_ACCESS);
    await mockOrder(page);
    const sent: unknown[] = [];
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/confirm`, async (route) => {
      sent.push(route.request().postDataJSON());
      await route.fulfill({
        json: {
          ...ORDER,
          allowedActions: ['prepare', 'cancel'],
          rowVersion: NEXT_VERSION,
          status: 'Confirmed',
        },
      });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await statusPanel(page).getByRole('button', { name: copy.status.confirm, exact: true }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: copy.dialogs.confirm.action }).click();

    await expect(
      statusPanel(page).getByRole('button', { name: copy.status.prepare, exact: true }),
    ).toBeVisible();
    expect(sent).toEqual([{ rowVersion: ROW_VERSION }]);
  });

  test('a view-only user sees the disabled buttons and the lock note', async ({ page }) => {
    await signIn(page, ['Orders.View']);
    await mockOrder(page);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('AS-20418');
    const buttons = statusPanel(page).getByRole('button');
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all()) await expect(button).toBeDisabled();
    await expect(statusPanel(page).getByText(copy.locked.split('{role}')[0] ?? '')).toBeVisible();
  });

  test('a 403 from the API shows the error state and no action', async ({ page }) => {
    await signIn(page, FULL_ACCESS);
    await mockOrder(page, ORDER, 403);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByText(copy.errorTitle)).toBeVisible();
    await expect(page.getByRole('button', { name: copy.status.confirm, exact: true })).toHaveCount(
      0,
    );
  });

  test('a user without Orders.View never requests the order', async ({ page }) => {
    await signIn(page, ['Books.Edit']);
    let requested = false;
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) => {
      requested = true;

      return route.fulfill({ json: ORDER });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1 })).not.toContainText('AS-20418');
    expect(requested).toBe(false);
  });
});
