import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the order and the three printable pages are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.orderDetails;
const ORDER_ID = 'o-1';
const PERMISSIONS = ['Orders.View', 'Payments.Review'];
const EMPTY_LIST = { items: [], page: 1, pageSize: 10, totalCount: 0, totalPages: 0 };
const FLAG_ON = [{ displayNameAr: 'طباعة الفواتير', isEnabled: true, key: 'Orders.InvoicePrint' }];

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
      status: 'Submitted',
      submittedAt: null,
      transactionReference: null,
    },
  ],
  pricing: { couponCode: null, couponDiscount: 0, shippingFee: 40, subtotal: 120, total: 160 },
  requiresManualRefund: false,
  rowVersion: 'AAAAAAAAB9E=',
  shipment: null,
  status: 'PaymentReview',
  timeline: [{ at: '2026-10-12T10:42:00Z', status: 'PaymentReview' }],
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

test.describe('owner confirms the payment from the order head', () => {
  test('approves the submitted payment after the dialog and shows the confirmed order', async ({
    page,
  }) => {
    let approved = 0;
    const calls: string[] = [];

    await signIn(page, FLAG_ON);
    await page.route('**/api/v1/admin/payments/p-1/approve', (route) => {
      approved += 1;
      calls.push('approve');

      return route.fulfill({ status: 204 });
    });
    await page.goto(`/admin/orders/${ORDER_ID}`);
    await expect(page.getByRole('heading', { level: 1, name: /AS-20418/ })).toBeVisible();

    await page.unroute(`**/api/v1/admin/orders/${ORDER_ID}`);
    await page.route(`**/api/v1/admin/orders/${ORDER_ID}`, (route) =>
      route.fulfill({
        json: {
          ...ORDER,
          payments: [{ ...ORDER.payments[0], status: 'Approved' }],
          status: 'Confirmed',
        },
      }),
    );
    await page.getByRole('button', { name: copy.confirmPayment }).first().click();
    await page.getByRole('alertdialog').getByRole('button', { name: copy.confirmPayment }).click();

    await expect.poll(() => approved).toBe(1);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    expect(calls).toEqual(['approve']);
  });
});
