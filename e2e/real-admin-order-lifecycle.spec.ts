import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';
import { RealScenario, requireRealApi, signIn } from './support/real-api';
import { requireEnv, signInWith, watchPage } from './support/real-admin';

// Real-API order lifecycle (Task 36, owner only). A customer places a bank-transfer order for a seeded book and uploads
// the receipt; a SuperAdmin then accepts the payment and walks the order Confirmed -> Preparing -> Shipped -> Delivered
// and opens the print page. Every transition is asserted in the admin UI. Needs E2E_CUSTOMER_* and E2E_ADMIN_*.
requireRealApi();
test.beforeAll(() => requireEnv(['E2E_ADMIN_EMAIL', 'E2E_ADMIN_PASSWORD']));
test.describe.configure({ mode: 'serial' });
test.use({ trace: 'off', screenshot: 'off', video: 'off' });

const copy = messages.admin.orderDetails;
const statusLabels = messages.admin.status.order as Record<string, string>;

// A 1x1 PNG: a valid image of a few bytes, far below the 5 MB limit.
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64',
);

async function expectStatus(page: Page, status: string) {
  const panel = page.getByRole('region', { name: copy.status.title });
  await expect(panel.locator('select').first()).toContainText(statusLabels[status] ?? status);
}

async function confirmDialog(page: Page, action: string) {
  await page.getByRole('alertdialog').getByRole('button', { name: action, exact: true }).click();
  await expect(page.getByRole('alertdialog')).toBeHidden();
}

test('a transfer order goes from payment to delivery through the admin screens', async ({
  browser,
  page,
}) => {
  test.setTimeout(300_000);
  await signIn(page);
  const scenario = new RealScenario(page);
  try {
    // 1. Customer: place the order and upload the receipt.
    const { preview } = await scenario.addSeedBook();
    await preview;
    await page.getByRole('radio', { name: messages.checkout.manualTransfer }).check();
    const order = await scenario.placeOrder();
    const form = page.getByRole('form', { name: messages.orders.proofTitle });
    await form
      .getByLabel(messages.orders.proofFile)
      .setInputFiles({ name: 'receipt.png', mimeType: 'image/png', buffer: PNG_1X1 });
    await form.getByRole('button', { name: messages.orders.proofSubmit }).click();
    await expect(page.getByText(messages.orders.proofReceived)).toBeVisible();

    // 2. SuperAdmin in a separate browser context.
    const adminContext = await browser.newContext();
    const admin = await adminContext.newPage();
    const problems = watchPage(admin);
    try {
      await signInWith(admin, 'E2E_ADMIN_EMAIL', 'E2E_ADMIN_PASSWORD');
      await admin.goto(`/admin/orders/${encodeURIComponent(order.id)}`);
      await expect(admin.getByRole('heading', { level: 1 })).toContainText(
        String(order.orderNumber ?? order.id),
      );
      await expectStatus(admin, 'PaymentReview');

      // Accept the payment, then confirm the order.
      await admin.getByRole('button', { name: copy.confirmPayment }).first().click();
      await confirmDialog(admin, copy.confirmPayment);
      await admin.getByRole('button', { name: copy.status.confirm, exact: true }).click();
      await confirmDialog(admin, copy.dialogs.confirm.action);
      await expectStatus(admin, 'Confirmed');

      await admin.getByRole('button', { name: copy.status.prepare, exact: true }).click();
      await confirmDialog(admin, copy.dialogs.prepare.action);
      await expectStatus(admin, 'Preparing');

      await admin.getByLabel(copy.shipping.carrier).fill('E2E carrier');
      await admin.getByLabel(copy.shipping.tracking).fill(`E2E-${Date.now()}`);
      await admin.getByRole('button', { name: copy.status.ship, exact: true }).click();
      await confirmDialog(admin, copy.dialogs.ship.action);
      await expectStatus(admin, 'Shipped');

      await admin.getByRole('button', { name: copy.status.deliver, exact: true }).click();
      await confirmDialog(admin, copy.dialogs.deliver.action);
      await expectStatus(admin, 'Delivered');

      // Invoice: the print page lists the order and opens the invoice.
      await admin.goto(`/admin/orders/prints?order=${encodeURIComponent(order.id)}`);
      await expect(
        admin.getByRole('heading', { level: 1, name: messages.admin.prints.title }),
      ).toBeVisible();
      expect(
        problems.filter((item) => !item.startsWith('console:')),
        problems.join('\n'),
      ).toEqual([]);
    } finally {
      await adminContext.close();
    }

    // 3. The customer sees the delivered order.
    await page.goto(`/account/orders/${encodeURIComponent(order.id)}`);
    await expect(page.getByText(messages.orders.status.Delivered).first()).toBeVisible();
  } finally {
    await scenario.cleanup();
  }
});
