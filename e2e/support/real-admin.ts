import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, type Page } from '@playwright/test';

import messages from '../../src/i18n/messages/ar.json';

// Helpers for the real-API admin specs (Task 36). Credentials come from environment variables only: E2E_ADMIN_* is a
// SuperAdmin, E2E_STAFF_* is a plain Admin (default role) and E2E_CUSTOMER_* is the customer who places the order.
// Missing variables FAIL the spec before any API is spawned; only the variable NAMES are ever printed.
export function requireEnv(names: readonly string[]) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Real-API specs need these environment variables: ${missing.join(', ')}.`);
  }
}

export async function signInWith(page: Page, emailVar: string, passwordVar: string) {
  const email = process.env[emailVar];
  const password = process.env[passwordVar];
  if (!email || !password) throw new Error(`${emailVar} / ${passwordVar} are missing.`);

  await page.goto('/login');
  await page.getByLabel(messages.auth.email, { exact: true }).fill(email);
  await page.getByLabel(messages.auth.password, { exact: true }).fill(password);
  await page.getByRole('button', { name: messages.auth.login, exact: true }).click();
  await expect(page).not.toHaveURL(/\/login(?:\?|$)/);
}

// The built admin routes, read from the same list the navigation uses so the smoke pass never drifts from it.
export function builtAdminRoutes(): string[] {
  const source = readFileSync(
    join(process.cwd(), 'src/modules/admin-shell/nav/nav-config.ts'),
    'utf8',
  );
  const block = source.slice(source.indexOf('BUILT_ADMIN_ROUTES'));
  const end = block.indexOf(']);');
  const list = block.slice(0, end);
  const paths = ['/admin'];
  for (const match of list.matchAll(/adminRoute\('([^']+)'\)/g)) {
    paths.push(`/admin/${match[1]}`);
  }
  return paths;
}

// Collects console errors and failed or 5xx responses so a smoke test can assert none happened.
export function watchPage(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    // A 403/404 the page handles shows up as a resource-load console error: only server faults are problems here.
    if (message.type() === 'error' && !/status of (?:4\d\d)/.test(message.text())) {
      problems.push(`console: ${message.text()}`);
    }
  });
  page.on('response', (response) => {
    if (response.status() >= 500)
      problems.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });
  return problems;
}
