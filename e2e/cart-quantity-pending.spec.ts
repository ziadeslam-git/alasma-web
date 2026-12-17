import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// The cart page keeps its content on screen while a quantity changes: the number moves at once, only that line and the
// totals show as pending, and a refusal puts the old number back. No real API: the cart endpoints are answered here.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.cart;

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

function cartOf(quantity: number) {
  const line = (id: number, count: number) => ({
    coverImageUrl: null,
    discountPercent: 0,
    itemId: id,
    kind: 'Book',
    lineTotal: count * 50,
    listUnitPrice: 50,
    productId: id,
    slug: `book-${id}`,
    title: `كتاب ${id}`,
    unitPrice: 50,
    quantity: count,
    warnings: [],
  });

  return {
    items: [line(1, quantity), line(2, 1)],
    itemsCount: 2,
    subtotal: (quantity + 1) * 50,
    totalQuantity: quantity + 1,
  };
}

async function serveCart(page: Page, put: 'ok' | 'refuse') {
  let quantity = 1;
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => (release = resolve));
  let cartGets = 0;

  await page.route('**/api/v1/cart', (route) => {
    cartGets += 1;

    return route.fulfill({ json: cartOf(quantity) });
  });
  await page.route('**/api/v1/cart/items/1', async (route) => {
    await gate;
    if (put === 'refuse')
      return route.fulfill({
        body: JSON.stringify({ code: 'stock_insufficient', status: 409, title: 'x' }),
        contentType: 'application/problem+json',
        status: 409,
      });
    quantity = 2;

    return route.fulfill({ status: 204 });
  });

  return { cartGets: () => cartGets, release };
}

test('a quantity change keeps the cart on screen and updates the number at once', async ({
  page,
}) => {
  await signIn(page, 'http://localhost:3100');
  const cart = await serveCart(page, 'ok');
  await page.goto('/cart');
  const rowOne = page.locator('li', { hasText: 'كتاب 1' });

  await expect(rowOne).toBeVisible();
  const getsBefore = cart.cartGets();
  await rowOne.getByRole('button', { name: copy.increaseQuantity }).click();

  // while the request is held: the new number shows, the line is pending, nothing flashed to a skeleton
  await expect(rowOne.locator('span', { hasText: /^2$/ })).toBeVisible();
  await expect(rowOne).toHaveAttribute('aria-busy', 'true');
  await expect(rowOne.getByRole('button', { name: copy.increaseQuantity })).toBeDisabled();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.locator('li', { hasText: 'كتاب 2' })).toBeVisible();

  cart.release();

  await expect(rowOne).not.toHaveAttribute('aria-busy', 'true');
  await expect(rowOne.locator('span', { hasText: /^2$/ })).toBeVisible();
  expect(cart.cartGets()).toBeGreaterThan(getsBefore);
});

test('a refused change puts the old number back and says why', async ({ page }) => {
  await signIn(page, 'http://localhost:3100');
  const cart = await serveCart(page, 'refuse');
  await page.goto('/cart');
  const rowOne = page.locator('li', { hasText: 'كتاب 1' });

  await rowOne.getByRole('button', { name: copy.increaseQuantity }).click();
  await expect(rowOne.locator('span', { hasText: /^2$/ })).toBeVisible();
  cart.release();

  await expect(page.getByRole('alert')).toBeVisible();
  await expect(rowOne.locator('span', { hasText: /^1$/ })).toBeVisible();
  await expect(rowOne.getByRole('button', { name: copy.increaseQuantity })).toBeEnabled();
});
