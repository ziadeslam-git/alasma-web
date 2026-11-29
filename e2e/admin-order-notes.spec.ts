import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session and the order are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.orderDetails;
const ORDER_ID = 'o-1';
const ADMIN = ['Orders.View', 'Orders.AddNote', 'Orders.RaiseAlert'];
const FLAG_ON = [{ displayNameAr: 'تنبيهات الطلبات', isEnabled: true, key: 'Orders.Alerts' }];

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
  adminNotes: null as string | null,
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
  rowVersion: 'AAAAAAAAB9E=',
  shipment: null,
  status: 'PendingPayment',
  timeline: [{ at: '2026-10-12T10:42:00Z', status: 'PendingPayment' }],
};

async function signIn(
  page: Page,
  permissions: string[],
  features: { displayNameAr: string; isEnabled: boolean; key: string }[],
) {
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
        features,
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

async function mockOrder(page: Page, order: object = ORDER) {
  await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) => route.fulfill({ json: order }));
}

test.describe('admin order notes and alerts', () => {
  test('saves the first note with PATCH and shows what the API answered', async ({ page }) => {
    const seen: string[] = [];

    await signIn(page, ADMIN, FLAG_ON);
    await mockOrder(page);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/notes`, (route) => {
      seen.push(route.request().postData() ?? '');

      return route.fulfill({ json: { ...ORDER, adminNotes: 'تم التواصل مع العميل' } });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await page.getByRole('textbox', { name: copy.notes.title }).fill('تم التواصل مع العميل');
    await page.getByRole('button', { name: copy.notes.add }).click();

    await expect(page.getByText(copy.notes.saved)).toBeVisible();
    expect(JSON.parse(seen[0] ?? '{}')).toEqual({ note: 'تم التواصل مع العميل' });
    await expect(page.getByRole('textbox', { name: copy.notes.title })).toHaveValue('');
  });

  test('a second note asks first and names the text that is replaced', async ({ page }) => {
    const seen: string[] = [];

    await signIn(page, ADMIN, FLAG_ON);
    await mockOrder(page, { ...ORDER, adminNotes: 'الإيصال واضح' });
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/notes`, (route) => {
      seen.push(route.request().postData() ?? '');

      return route.fulfill({ json: { ...ORDER, adminNotes: 'نص جديد' } });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await page.getByRole('textbox', { name: copy.notes.title }).fill('نص جديد');
    await page.getByRole('button', { name: copy.notes.add }).click();

    const dialog = page.getByRole('alertdialog');

    await expect(dialog).toContainText('هيتبدل النص كله');
    await expect(dialog).toContainText('الإيصال واضح');
    expect(seen).toHaveLength(0);
    await dialog.getByRole('button', { name: copy.notes.dialog.action }).click();

    await expect(page.getByText(copy.notes.saved)).toBeVisible();
    expect(JSON.parse(seen[0] ?? '{}')).toEqual({ note: 'نص جديد' });
  });

  test('raises an alert with a type and a message, then shows the open alert', async ({ page }) => {
    const seen: string[] = [];

    await signIn(page, ADMIN, FLAG_ON);
    await mockOrder(page);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/alerts`, (route) => {
      seen.push(route.request().postData() ?? '');

      return route.fulfill({
        json: { id: 9, message: 'x', orderId: ORDER_ID, status: 'Open', type: 'Other' },
        status: 201,
      });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await page.getByRole('button', { name: copy.raiseAlert }).click();

    const dialog = page.getByRole('dialog');

    await dialog.getByRole('button', { name: copy.alert.submit }).click();
    await expect(dialog.getByText(copy.alert.typeRequired)).toBeVisible();
    expect(seen).toHaveLength(0);

    await dialog.getByRole('combobox').selectOption('SuspiciousOrder');
    await dialog.getByRole('textbox').fill('نفس الرقم استُخدم في ثلاث طلبات');
    await dialog.getByRole('button', { name: copy.alert.submit }).click();

    await expect(page.getByText(copy.alert.raised)).toBeVisible();
    expect(JSON.parse(seen[0] ?? '{}')).toEqual({
      message: 'نفس الرقم استُخدم في ثلاث طلبات',
      type: 'SuspiciousOrder',
    });
    await expect(page.getByText(copy.openAlerts.replace('{count}', '1'))).toBeVisible();
  });

  test('without the Orders.Alerts flag the alert button is hidden', async ({ page }) => {
    await signIn(page, ADMIN, []);
    await mockOrder(page);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();
    await expect(page.getByRole('button', { name: copy.raiseAlert })).toHaveCount(0);
  });

  test('without Orders.AddNote the note field and button are disabled', async ({ page }) => {
    await signIn(page, ['Orders.View'], FLAG_ON);
    await mockOrder(page);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('textbox', { name: copy.notes.title })).toBeDisabled();
    await expect(page.getByRole('button', { name: copy.notes.add })).toBeDisabled();
  });
});
