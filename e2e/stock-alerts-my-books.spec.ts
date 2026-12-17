import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// T044, T045 and the cart reminder opt-out. No real API: the session, /me and the endpoints are answered by the test.
// The notify-me button is checked on the dev book preview, which only `next dev` (3101) serves.
const HINT_COOKIE = 'alasma_has_session';
const DEV_ORIGIN = 'http://localhost:3101';
const stockCopy = messages.stockAlerts;
const booksCopy = messages.myBooks;
const reminderCopy = messages.cartReminderUnsubscribe;

const MY_BOOK = {
  authors: ['سامي الحكيم'],
  bookId: 1,
  coverImageUrl: null,
  lastPurchasedAt: '2026-11-20T10:00:00Z',
  slug: 'zilal',
  title: 'ظلال الحكاية',
  totalQuantity: 2,
};

async function signIn(page: Page, origin: string) {
  await page.context().addCookies([{ name: HINT_COOKIE, value: '1', url: origin }]);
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
        email: 'customer@example.test',
        emailConfirmed: true,
        features: [],
        firstName: 'Test',
        fullName: 'Test Customer',
        id: 5,
        lastName: 'Customer',
        permissions: [],
        phone: null,
        preferredLanguage: 'ar',
        roles: ['Customer'],
      },
    }),
  );
}

test('my books lists the purchased books and links to each book', async ({ page }) => {
  await signIn(page, 'http://localhost:3100');
  await page.route('**/api/v1/me/books**', (route) =>
    route.fulfill({
      json: {
        hasNextPage: false,
        hasPreviousPage: false,
        items: [MY_BOOK],
        page: 1,
        pageSize: 48,
        totalCount: 1,
        totalPages: 1,
      },
    }),
  );
  await page.goto('/account/my-books');

  await expect(page.getByRole('heading', { level: 1, name: booksCopy.title })).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(MY_BOOK.title) })).toHaveAttribute(
    'href',
    '/books/zilal',
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);

  const axe = await new AxeBuilder({ page }).analyze();

  expect(axe.violations).toEqual([]);
});

test('the cart reminder link asks first, posts the token once, and says it is done', async ({
  page,
}) => {
  const bodies: unknown[] = [];

  await page.route('**/api/v1/cart-reminders/unsubscribe', (route) => {
    bodies.push(route.request().postDataJSON());

    return route.fulfill({ status: 204 });
  });
  await page.goto('/cart-reminders/unsubscribe?token=abc123');

  await expect(page).toHaveURL(/\/cart-reminders\/unsubscribe$/);
  expect(bodies).toEqual([]);
  await page.getByRole('button', { name: reminderCopy.confirm }).click();

  await expect(page.getByText(reminderCopy.done)).toBeVisible();
  expect(bodies).toEqual([{ token: 'abc123' }]);
});

test('an invalid reminder link says so', async ({ page }) => {
  await page.route('**/api/v1/cart-reminders/unsubscribe', (route) =>
    route.fulfill({ contentType: 'application/problem+json', json: { status: 400 }, status: 400 }),
  );
  await page.goto('/cart-reminders/unsubscribe?token=bad');
  await page.getByRole('button', { name: reminderCopy.confirm }).click();

  await expect(page.getByText(reminderCopy.invalid)).toBeVisible();
});

test('a signed-in customer asks to be told when the book is back, then cancels', async ({
  page,
}) => {
  const calls: string[] = [];

  await signIn(page, DEV_ORIGIN);
  await page.route('**/api/v1/stock-alerts/ids', (route) =>
    route.fulfill({ json: { bookIds: [] } }),
  );
  await page.route('**/api/v1/books/*/stock-alert', (route) => {
    calls.push(route.request().method());

    return route.fulfill({ status: route.request().method() === 'POST' ? 201 : 204 });
  });
  await page.goto(`${DEV_ORIGIN}/dev/book?state=out-of-stock`);

  const ask = page
    .getByRole('button', { name: new RegExp(stockCopy.requestLabel.split('{title}')[0] ?? '') })
    .first();

  await expect(ask).toBeEnabled();
  await ask.click();
  await expect(
    page
      .getByRole('button', { name: new RegExp(stockCopy.cancelLabel.split('{title}')[0] ?? '') })
      .first(),
  ).toBeVisible();
  expect(calls).toEqual(['POST']);
});
