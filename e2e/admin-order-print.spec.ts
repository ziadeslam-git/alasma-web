import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the order and the three printable pages are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.orderDetails;
const ORDER_ID = 'o-1';
const PERMISSIONS = ['Orders.View'];
const FLAG_ON = [{ displayNameAr: 'طباعة الفواتير', isEnabled: true, key: 'Orders.InvoicePrint' }];
const FLAG_OFF = [
  { displayNameAr: 'طباعة الفواتير', isEnabled: false, key: 'Orders.InvoicePrint' },
];
const DOCUMENT =
  '<!doctype html><html dir="rtl"><body><h1>فاتورة تجريبية AS-20418</h1></body></html>';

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
  allowedActions: [],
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
  paymentMethod: 'ManualTransfer',
  payments: [
    {
      amount: 160,
      hasProof: true,
      id: 'p-1',
      method: 'ManualTransfer',
      rejectionReason: null,
      reviewedAt: null,
      reviewedBy: null,
      senderPhone: null,
      status: 'Approved',
      submittedAt: null,
      transactionReference: null,
    },
  ],
  pricing: { couponCode: null, couponDiscount: 0, shippingFee: 40, subtotal: 120, total: 160 },
  requiresManualRefund: false,
  rowVersion: 'AAAAAAAAB9E=',
  shipment: null,
  status: 'Confirmed',
  timeline: [{ at: '2026-10-12T10:42:00Z', status: 'Confirmed' }],
};

async function signIn(
  page: Page,
  features: { displayNameAr: string; isEnabled: boolean; key: string }[],
  order: object = ORDER,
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
        permissions: PERMISSIONS,
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Admin'],
      },
    }),
  );
  await page.route('**/api/v1/shipping/zones', (route) => route.fulfill({ json: [] }));
  await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) => route.fulfill({ json: order }));
}

function html(route: { fulfill: (options: object) => Promise<void> }) {
  return route.fulfill({ body: DOCUMENT, contentType: 'text/html; charset=utf-8' });
}

test.describe('admin order printed pages', () => {
  test('lists the invoice, the receipt and the shipping label for a confirmed order', async ({
    page,
  }) => {
    await signIn(page, FLAG_ON);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await page.getByRole('button', { name: copy.print }).click();

    await expect(page.getByRole('menuitem')).toHaveText([
      copy.printMenu.invoice,
      copy.printMenu.receipt,
      copy.printMenu.shippingLabel,
    ]);
    await expect(page.getByText(copy.printMenu.hint)).toBeVisible();
  });

  test('opens the invoice in a new tab with the token and closes the menu', async ({ page }) => {
    let authorization: string | undefined;

    await signIn(page, FLAG_ON);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/invoice`, (route) => {
      authorization = route.request().headers().authorization;

      return html(route);
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);
    await page.getByRole('button', { name: copy.print }).click();

    const popup = page.context().waitForEvent('page');

    await page.getByRole('menuitem', { name: copy.printMenu.invoice }).click();

    const tab = await popup;

    await expect(tab.getByRole('heading', { name: /فاتورة تجريبية/ })).toBeVisible();
    expect(authorization).toBe('Bearer e2e-access-token');
    await expect(page.getByRole('menu')).toHaveCount(0);
  });

  test('opens the receipt of the approved payment and the shipping label', async ({ page }) => {
    const calls: string[] = [];

    await signIn(page, FLAG_ON);
    await page.route('**/api/v1/admin/payments/p-1/receipt', (route) => {
      calls.push('receipt');

      return html(route);
    });
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/shipping-label`, (route) => {
      calls.push('label');

      return html(route);
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    for (const name of [copy.printMenu.receipt, copy.printMenu.shippingLabel]) {
      await page.getByRole('button', { name: copy.print }).click();
      const popup = page.context().waitForEvent('page');

      await page.getByRole('menuitem', { name }).click();
      await popup;
    }

    expect(calls).toEqual(['receipt', 'label']);
  });

  test('explains a 422 and leaves no empty tab', async ({ page }) => {
    await signIn(page, FLAG_ON);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/invoice`, (route) =>
      route.fulfill({
        contentType: 'application/problem+json',
        json: { code: 'invoice_not_available', status: 422, title: 'x', type: 'about:blank' },
        status: 422,
      }),
    );
    await page.goto(`/admin/orders/${ORDER_ID}`);
    await page.getByRole('button', { name: copy.print }).click();
    await page.getByRole('menuitem', { name: copy.printMenu.invoice }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.apiErrors.codes.invoice_not_available }),
    ).toBeVisible();
    await expect.poll(() => page.context().pages().length).toBe(1);
  });

  test('has no print button before the order is confirmed', async ({ page }) => {
    await signIn(page, FLAG_ON, { ...ORDER, status: 'PendingPayment', payments: [] });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();
    await expect(page.getByRole('button', { name: copy.print })).toHaveCount(0);
  });

  test('is hidden without the flag and faded when it is switched off', async ({ page }) => {
    await signIn(page, []);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();
    await expect(page.getByRole('button', { name: copy.print })).toHaveCount(0);

    const off = await page.context().newPage();

    await signIn(off, FLAG_OFF);
    await off.goto(`/admin/orders/${ORDER_ID}`);
    await expect(off.getByRole('button', { name: copy.print })).toBeDisabled();
  });
});
