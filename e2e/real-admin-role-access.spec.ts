import { expect, test } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';
import { requireRealApi } from './support/real-api';
import { requireEnv, signInWith, watchPage } from './support/real-admin';

// Real-API role check (Task 36, owner only): the default Admin role reaches orders, notes and alerts, and every other
// screen ends in the friendly forbidden state with no uncaught error. Needs E2E_STAFF_EMAIL and E2E_STAFF_PASSWORD
// (an account with the default Admin role, no extra permissions).
requireRealApi({ needsCustomer: false });
test.beforeAll(() => requireEnv(['E2E_STAFF_EMAIL', 'E2E_STAFF_PASSWORD']));
test.describe.configure({ mode: 'serial' });
test.use({ trace: 'off', screenshot: 'off', video: 'off' });

const ALLOWED = ['/admin/orders', '/admin/alerts'];
const DENIED = [
  '/admin/books',
  '/admin/users',
  '/admin/settings',
  '/admin/permissions',
  '/admin/audit-log',
  '/admin/payments',
];

test('a default Admin sees orders and alerts but a forbidden state elsewhere', async ({ page }) => {
  test.setTimeout(300_000);
  const problems = watchPage(page);
  await signInWith(page, 'E2E_STAFF_EMAIL', 'E2E_STAFF_PASSWORD');

  for (const path of ALLOWED) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(messages.admin.forbidden.title)).toBeHidden();
  }
  for (const path of DENIED) {
    await page.goto(path);
    await expect(page.getByText(messages.admin.forbidden.title), path).toBeVisible({
      timeout: 30_000,
    });
  }
  expect(
    problems.filter((item) => !item.startsWith('console:')),
    problems.join('\n'),
  ).toEqual([]);
});
