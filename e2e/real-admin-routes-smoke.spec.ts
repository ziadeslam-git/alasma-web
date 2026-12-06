import { expect, test } from '@playwright/test';

import { requireRealApi } from './support/real-api';
import { builtAdminRoutes, requireEnv, signInWith, watchPage } from './support/real-admin';

// Real-API smoke (Task 36, owner only): every BUILT_ADMIN_ROUTES page opens as a SuperAdmin with no console error, no
// 5xx response and no sideways scroll at 390px. Needs E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (a SuperAdmin on the
// _FrontendDev database).
requireRealApi({ needsCustomer: false });
test.beforeAll(() => requireEnv(['E2E_ADMIN_EMAIL', 'E2E_ADMIN_PASSWORD']));
test.describe.configure({ mode: 'serial' });
test.use({ trace: 'off', screenshot: 'off', video: 'off', viewport: { width: 390, height: 844 } });

test('every built admin page loads cleanly for a SuperAdmin at 390px', async ({ page }) => {
  test.setTimeout(600_000);
  const problems = watchPage(page);
  await signInWith(page, 'E2E_ADMIN_EMAIL', 'E2E_ADMIN_PASSWORD');

  const failures: string[] = [];
  for (const path of builtAdminRoutes()) {
    problems.length = 0;
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflow > 0) problems.push(`horizontal scroll: ${overflow}px`);
    if (problems.length > 0) failures.push(`${path}: ${problems.join(' | ')}`);
  }
  expect(failures, failures.join('\n')).toEqual([]);
});
