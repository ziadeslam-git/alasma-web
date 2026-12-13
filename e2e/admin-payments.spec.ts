import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session and the payment queue are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.payments;
const OWNER = ['Orders.View', 'Payments.Review'];
const SIGNED_URL = 'https://files.example.test/e2e-proof-token';

type Row = ReturnType<typeof row>;

function row(index: number) {
  return {
    amount: 412 + index,
    customerName: ['أحمد محمد', 'منى سعيد'][index] ?? 'عميل',
    method: 'ManualTransfer',
    orderExpiresAt: new Date(Date.now() + (46 - index * 16) * 3_600_000 - 60_000).toISOString(),
    orderId: `o-${index}`,
    orderNumber: `AS-2041${index}`,
    paymentId: `p-${index}`,
    rejectionReason: null,
    senderPhone: null,
    status: 'Submitted',
    submittedAt: null,
    transactionReference: null,
  };
}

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

// The queue the API holds. Approve and reject remove the row, like the API does.
async function mockQueue(
  page: Page,
  queue: Row[],
  writes: { approved: string[]; rejected: string[] },
) {
  await page.route('**/api/v1/admin/payments?**', (route) => {
    const query = new URL(route.request().url()).searchParams;
    const items = query.get('status') === 'Rejected' ? [] : queue;

    return route.fulfill({
      json: {
        hasNextPage: false,
        hasPreviousPage: false,
        items,
        page: 1,
        pageSize: Number(query.get('pageSize')),
        totalCount: query.get('status') === 'Rejected' ? 2 : items.length,
        totalPages: 1,
      },
    });
  });
  await page.route('**/api/v1/admin/payments/*/approve', (route) => {
    const id = route.request().url().split('/').at(-2) ?? '';

    writes.approved.push(id);
    queue.splice(
      queue.findIndex((item) => item.paymentId === id),
      1,
    );

    return route.fulfill({ json: {} });
  });
  await page.route('**/api/v1/admin/payments/*/reject', (route) => {
    const id = route.request().url().split('/').at(-2) ?? '';

    writes.rejected.push(`${id}:${route.request().postData() ?? ''}`);
    queue.splice(
      queue.findIndex((item) => item.paymentId === id),
      1,
    );

    return route.fulfill({ json: {} });
  });
}

test.describe('admin payment review', () => {
  test('shows the queue with the frame fields and the sub-navigation link', async ({ page }) => {
    await signIn(page, OWNER);
    await mockQueue(page, [row(0), row(1)], { approved: [], rejected: [] });
    await page.goto('/admin/payments');

    await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible();
    await expect(page.getByText('#AS-20410')).toBeVisible();
    await expect(page.getByText('أحمد محمد')).toBeVisible();
    await expect(page.getByText(copy.paymentMethods.ManualTransfer).first()).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await expect(
      page.getByRole('link', { name: messages.admin.orders.subNav.payments }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('the owner approves after the dialog and the row leaves the queue', async ({ page }) => {
    const writes = { approved: [] as string[], rejected: [] as string[] };

    await signIn(page, OWNER);
    await mockQueue(page, [row(0), row(1)], writes);
    await page.goto('/admin/payments');

    await page.getByRole('button', { name: 'تأكيد دفعة الطلب AS-20410' }).click();
    await expect(page.getByText(copy.dialogs.approve.description)).toBeVisible();
    await page.getByRole('button', { name: copy.dialogs.approve.action }).click();

    await expect(page.getByText('#AS-20410')).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(1);
    expect(writes.approved).toEqual(['p-0']);
  });

  test('the owner rejects only with a reason', async ({ page }) => {
    const writes = { approved: [] as string[], rejected: [] as string[] };

    await signIn(page, OWNER);
    await mockQueue(page, [row(0), row(1)], writes);
    await page.goto('/admin/payments');

    await page.getByRole('button', { name: 'رفض دفعة الطلب AS-20411' }).click();
    // No reason yet: the confirm button stays disabled and nothing is sent.
    await expect(page.getByRole('button', { name: copy.dialogs.reject.action })).toBeDisabled();
    expect(writes.rejected).toHaveLength(0);

    await page.getByRole('alertdialog').getByRole('textbox').fill('المبلغ غير مطابق');
    await page.getByRole('button', { name: copy.dialogs.reject.action }).click();

    await expect(page.getByText('#AS-20411')).toHaveCount(0);
    expect(writes.rejected).toHaveLength(1);
    expect(writes.rejected[0]).toContain('p-1:');
    expect(writes.rejected[0]).toContain('المبلغ غير مطابق');
  });

  test('a default admin sees the cards and the receipt but no approve or reject buttons', async ({
    page,
  }) => {
    await signIn(page, ['Orders.View']);
    await mockQueue(page, [row(0)], { approved: [], rejected: [] });
    await page.goto('/admin/payments');

    await expect(page.getByText('#AS-20410')).toBeVisible();
    await expect(page.getByRole('button', { name: /عرض إيصال الطلب/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /تأكيد دفعة/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /رفض دفعة/ })).toHaveCount(0);
  });

  test('payment_not_submitted shows a message and refreshes the queue', async ({ page }) => {
    const queue = [row(0), row(1)];

    await signIn(page, OWNER);
    await mockQueue(page, queue, { approved: [], rejected: [] });
    await page.route('**/api/v1/admin/payments/p-0/approve', (route) => {
      queue.splice(0, 1);

      return route.fulfill({
        contentType: 'application/problem+json',
        json: { code: 'payment_not_submitted', status: 422, title: 'x', type: 'about:blank' },
        status: 422,
      });
    });
    await page.goto('/admin/payments');

    await page.getByRole('button', { name: 'تأكيد دفعة الطلب AS-20410' }).click();
    await page.getByRole('button', { name: copy.dialogs.approve.action }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.apiErrors.codes.payment_not_submitted }),
    ).toBeVisible();
    await expect(page.getByText('#AS-20410')).toHaveCount(0);
  });

  test('the receipt link is asked for at the click and shown in a dialog', async ({ page }) => {
    let proofRequests = 0;

    await signIn(page, OWNER);
    await mockQueue(page, [row(0)], { approved: [], rejected: [] });
    await page.route('**/api/v1/admin/payments/p-0/proof', (route) => {
      proofRequests += 1;

      return route.fulfill({ json: { expiresAt: '2030-01-01T00:00:00Z', url: SIGNED_URL } });
    });
    await page.route('https://files.example.test/**', (route) =>
      route.fulfill({ path: 'public/logo-alasma.svg', contentType: 'image/svg+xml' }),
    );
    await page.goto('/admin/payments');
    expect(proofRequests).toBe(0);

    await page.getByRole('button', { name: 'عرض إيصال الطلب AS-20410' }).click();

    const image = page.getByRole('dialog').getByRole('img');

    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', SIGNED_URL);
    expect(proofRequests).toBe(1);
    if (process.env.RECEIPT_SHOT) {
      await page.screenshot({
        path: `${process.env.RECEIPT_SHOT}-${test.info().project.name}.png`,
      });
    }
  });

  test('an empty queue shows the empty state', async ({ page }) => {
    await signIn(page, OWNER);
    await mockQueue(page, [], { approved: [], rejected: [] });
    await page.goto('/admin/payments');

    await expect(page.getByText(copy.empty.title)).toBeVisible();
  });

  test('a user without Orders.View never requests the queue', async ({ page }) => {
    let requested = false;

    await signIn(page, []);
    await page.route('**/api/v1/admin/payments?**', (route) => {
      requested = true;

      return route.fulfill({ json: {} });
    });
    await page.goto('/admin/payments');
    await page.waitForLoadState('networkidle');

    expect(requested).toBe(false);
    await expect(page.getByText('#AS-20410')).toHaveCount(0);
  });
});
