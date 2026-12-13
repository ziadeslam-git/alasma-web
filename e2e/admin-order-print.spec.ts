import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the order and the three printable pages are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.orderDetails;
const prints = messages.admin.prints;
const ORDER_ID = 'o-1';
const PERMISSIONS = ['Orders.View'];
const EMPTY_LIST = { items: [], page: 1, pageSize: 10, totalCount: 0, totalPages: 0 };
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
  await page.route('**/api/v1/admin/orders?*', (route) => route.fulfill({ json: EMPTY_LIST }));
  await page.route('**/api/v1/shipping/zones', (route) => route.fulfill({ json: [] }));
  await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) => route.fulfill({ json: order }));
}

function html(route: { fulfill: (options: object) => Promise<void> }) {
  return route.fulfill({ body: DOCUMENT, contentType: 'text/html; charset=utf-8' });
}

const PRINT_BUTTON = { exact: true, name: prints.print };

test.describe('admin printed reports', () => {
  test('links the order head to the prints page with the order', async ({ page }) => {
    await signIn(page, FLAG_ON);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await page.getByRole('link', { name: copy.print }).click();

    await expect(page).toHaveURL(new RegExp(`/admin/orders/prints\\?order=${ORDER_ID}`));
    await expect(page.getByRole('heading', { level: 1, name: prints.title })).toBeVisible();
    await expect(page.getByText(prints.invoice.title)).toBeVisible();
    await expect(page.getByText(prints.receipt.title)).toBeVisible();
    await expect(page.getByText(prints.label.title)).toBeVisible();
  });

  test('fetches the invoice with the token and opens the print dialog', async ({ page }) => {
    let authorization: string | undefined;
    const warnings: string[] = [];

    page.on('console', (message) => warnings.push(message.text()));
    // Count print() on the print frame: the real dialog cannot be observed.
    await page.addInitScript(() => {
      document.addEventListener(
        'load',
        (event) => {
          if (!(event.target instanceof HTMLIFrameElement) || !event.target.contentWindow) return;
          event.target.contentWindow.print = () => {
            document.body.dataset.printed = 'yes';
          };
        },
        true,
      );
    });
    await signIn(page, FLAG_ON);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/invoice`, (route) => {
      authorization = route.request().headers().authorization;

      return html(route);
    });
    await page.goto(`/admin/orders/prints?order=${ORDER_ID}`);
    await page.getByRole('button', PRINT_BUTTON).first().click();

    await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');
    await expect(page.frameLocator('iframe[data-print-frame]').locator('h1')).toHaveText(
      /فاتورة تجريبية/,
    );
    expect(authorization).toBe('Bearer e2e-access-token');
    expect(warnings.filter((text) => text.includes('print'))).toEqual([]);
  });

  test('explains a 422 and prints nothing', async ({ page }) => {
    await signIn(page, FLAG_ON);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}/invoice`, (route) =>
      route.fulfill({
        contentType: 'application/problem+json',
        json: { code: 'invoice_not_available', status: 422, title: 'x', type: 'about:blank' },
        status: 422,
      }),
    );
    await page.goto(`/admin/orders/prints?order=${ORDER_ID}`);
    await page.getByRole('button', PRINT_BUTTON).first().click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.apiErrors.codes.invoice_not_available }),
    ).toBeVisible();
    await expect(page.locator('iframe[data-print-frame]')).toHaveCount(0);
  });

  test('shows the empty state when no order is ready to print', async ({ page }) => {
    await signIn(page, FLAG_ON);
    await page.goto('/admin/orders/prints');

    await expect(page.getByText(prints.emptyTitle)).toBeVisible();
  });

  test('has no print link before the order is confirmed', async ({ page }) => {
    await signIn(page, FLAG_ON, { ...ORDER, status: 'PendingPayment', payments: [] });
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();
    await expect(page.getByRole('link', { name: copy.print })).toHaveCount(0);
  });

  test('is hidden without the flag and faded when it is switched off', async ({ page }) => {
    await signIn(page, []);
    await page.goto(`/admin/orders/${ORDER_ID}`);

    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();
    await expect(page.getByRole('link', { name: copy.print })).toHaveCount(0);

    const off = await page.context().newPage();

    await signIn(off, FLAG_OFF);
    await off.goto(`/admin/orders/${ORDER_ID}`);
    await expect(off.getByRole('button', { name: copy.print })).toBeDisabled();
  });
});
