import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the option lists, the book and the stock endpoints are answered by the test. The "server"
// holds the stock, so an adjustment changes what the next GET answers.
const HINT_COOKIE = 'alasma_has_session';
const stock = messages.admin.stock;
const dialogCopy = stock.adjustDialog;
const PROBLEM = 'application/problem+json';
const PERMS = ['Books.Edit', 'Books.ManageStock'];

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

type Json = Record<string, unknown>;

function book(over: Json = {}): Json {
  return {
    authors: [],
    categories: [{ categoryId: 30, isPrimary: true, name: 'روايات' }],
    coverImageUrl: null,
    coverImagePublicId: null,
    coverType: 'Hardcover',
    createdAt: '2026-10-01T10:00:00Z',
    description: '',
    discountPercent: 0,
    id: 5,
    images: [],
    internalCode: 'AS-0142',
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: null,
    language: 'Arabic',
    lowStockThreshold: 5,
    pageCount: null,
    price: 150,
    publishYear: null,
    publisherId: 3,
    rowVersion: 'AAAAAAAAB9E=',
    slug: 'book-5',
    status: 'Published',
    stockQuantity: 42,
    title: 'ظلال الحكاية',
    updatedAt: null,
    ...over,
  };
}

function listItem(id: number, over: Json = {}): Json {
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 0,
    id,
    internalCode: `BK-${id}`,
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: null,
    lowStockThreshold: 5,
    openStockAlertsCount: 0,
    price: 100,
    slug: `book-${id}`,
    status: 'Published',
    stockQuantity: 42,
    title: `كتاب ${id}`,
    ...over,
  };
}

function movement(over: Json = {}): Json {
  return {
    createdAt: '2026-11-29T08:20:00Z',
    createdBy: 3,
    id: 1,
    orderId: null,
    quantity: 20,
    reason: 'جرد الشهر',
    stockAfter: 62,
    type: 'Adjustment',
    ...over,
  };
}

function paged(items: Json[], total = items.length): Json {
  return {
    hasNextPage: false,
    hasPreviousPage: false,
    items,
    page: 1,
    pageSize: 20,
    totalCount: total,
    totalPages: 1,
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
  await page.route('**/api/v1/admin/authors?*', (route) =>
    route.fulfill({ json: { items: [], page: 1, pageSize: 100, totalCount: 0, totalPages: 0 } }),
  );
  await page.route('**/api/v1/categories', (route) =>
    route.fulfill({
      json: [{ bookCount: 0, children: [], id: 30, imageUrl: null, name: 'روايات', slug: 'n' }],
    }),
  );
  await page.route('**/api/v1/admin/publishers?*', (route) =>
    route.fulfill({
      json: {
        items: [{ id: 3, name: 'دار الأسمى' }],
        page: 1,
        pageSize: 100,
        totalCount: 1,
        totalPages: 1,
      },
    }),
  );
}

// The book 5 the "API" holds, its movements, and the adjustments endpoint (a handler decides each answer).
async function serveBook(
  page: Page,
  onAdjust: (body: Json, state: { book: Json }) => { body: Json; status: number },
) {
  const state = { book: book() };
  const bodies: Json[] = [];

  await page.route('**/api/v1/admin/books/5', (route) => route.fulfill({ json: state.book }));
  await page.route('**/api/v1/admin/books/5/stock-movements**', (route) =>
    route.fulfill({ json: paged([movement({ stockAfter: Number(state.book.stockQuantity) })]) }),
  );
  await page.route('**/api/v1/admin/books/5/stock-adjustments', async (route) => {
    const body = route.request().postDataJSON() as Json;

    bodies.push(body);

    const answer = onAdjust(body, state);

    await route.fulfill({
      body: JSON.stringify(answer.body),
      contentType: answer.status >= 400 ? PROBLEM : 'application/json',
      status: answer.status,
    });
  });

  return bodies;
}

test.describe('stock card on the book page', () => {
  test('adjusts with a movement, then shows the server number and the log', async ({ page }) => {
    await signIn(page, PERMS);

    const bodies = await serveBook(page, (body, state) => {
      state.book = book({ rowVersion: 'AAAAAAAAB9I=', stockQuantity: 62 });

      return { body: movement({ ...body, quantity: 20, stockAfter: 62 }), status: 201 };
    });

    await page.goto('/admin/books/5');

    const quantity = page.getByLabel(startsWith(messages.admin.bookForm.fields.quantity));

    await expect(quantity).toHaveValue('42');
    await expect(quantity).toHaveAttribute('readonly', '');
    await page.getByRole('button', { name: stock.adjust }).click();

    const dialog = page.getByRole('dialog');

    await dialog.getByLabel(startsWith(dialogCopy.quantity)).fill('20');
    await dialog.getByLabel(startsWith(dialogCopy.reason)).fill('جرد الشهر');
    await dialog.getByRole('button', { name: dialogCopy.submit }).click();

    await expect(quantity).toHaveValue('62');
    expect(bodies).toEqual([{ quantityDelta: 20, reason: 'جرد الشهر', type: 'Purchase' }]);

    await page.getByRole('button', { name: stock.card.openHistory }).click();
    await expect(page.getByText('جرد الشهر', { exact: true })).toBeVisible();
    await expect(page.getByText(/المخزون بعدها: 62/)).toBeVisible();
  });

  test('409 stock_insufficient names the available quantity and keeps the form', async ({
    page,
  }) => {
    await signIn(page, PERMS);
    await serveBook(page, () => ({
      body: { availableQuantity: 42, code: 'stock_insufficient', status: 409, title: 'x' },
      status: 409,
    }));
    await page.goto('/admin/books/5');
    await page.getByRole('button', { name: stock.adjust }).click();

    const dialog = page.getByRole('dialog');

    await dialog.getByLabel(dialogCopy.type).selectOption('Adjustment');
    await dialog.getByLabel(dialogCopy.direction).selectOption('decrease');
    await dialog.getByLabel(startsWith(dialogCopy.quantity)).fill('45');
    await dialog.getByLabel(startsWith(dialogCopy.reason)).fill('جرد');
    await dialog.getByRole('button', { name: dialogCopy.submit }).click();

    await expect(
      dialog.getByText(dialogCopy.insufficient.replace('{available}', '42')),
    ).toBeVisible();
    await expect(dialog.getByLabel(startsWith(dialogCopy.quantity))).toHaveValue('45');
  });

  test('a decrease above 50 asks first and sends a negative quantityDelta', async ({ page }) => {
    await signIn(page, PERMS);

    const bodies = await serveBook(page, (body, state) => {
      state.book = book({ stockQuantity: 2 });

      return { body: movement({ ...body, quantity: -60, stockAfter: 2 }), status: 201 };
    });

    await page.goto('/admin/books/5');
    await page.getByRole('button', { name: stock.adjust }).click();

    const dialog = page.getByRole('dialog');

    await dialog.getByLabel(dialogCopy.type).selectOption('Adjustment');
    await dialog.getByLabel(dialogCopy.direction).selectOption('decrease');
    await dialog.getByLabel(startsWith(dialogCopy.quantity)).fill('60');
    await dialog.getByLabel(startsWith(dialogCopy.reason)).fill('خطأ جرد');
    await dialog.getByRole('button', { name: dialogCopy.submit }).click();

    await expect(page.getByText(dialogCopy.confirmBody.replace('{quantity}', '60'))).toBeVisible();
    expect(bodies).toHaveLength(0);

    await page.getByRole('button', { name: dialogCopy.confirmDecrease }).click();
    await expect(page.getByLabel(startsWith(messages.admin.bookForm.fields.quantity))).toHaveValue(
      '2',
    );
    expect(bodies).toEqual([{ quantityDelta: -60, reason: 'خطأ جرد', type: 'Adjustment' }]);
  });

  test('without Books.ManageStock the card has no stock actions', async ({ page }) => {
    await signIn(page, ['Books.Edit']);
    await serveBook(page, () => ({ body: {}, status: 500 }));
    await page.goto('/admin/books/5');

    await expect(page.getByLabel(startsWith(messages.admin.bookForm.fields.quantity))).toHaveValue(
      '42',
    );
    await expect(page.getByRole('button', { name: stock.adjust })).toHaveCount(0);
  });
});

test.describe('stock page', () => {
  async function serveList(page: Page) {
    const queries: string[] = [];

    await page.route('**/api/v1/admin/books/low-stock**', (route) =>
      route.fulfill({ json: { ...paged([], 9), pageSize: 1 } }),
    );
    await page.route(/\/api\/v1\/admin\/books(\?.*)?$/, (route) => {
      queries.push(new URL(route.request().url()).search);

      return route.fulfill({
        json: paged([
          listItem(1),
          listItem(2, { stockQuantity: 3 }),
          listItem(3, { openStockAlertsCount: 12, stockQuantity: 0 }),
        ]),
      });
    });
    await page.route('**/api/v1/admin/books/2/stock-movements**', (route) =>
      route.fulfill({ json: paged([movement({ id: 9, reason: 'سبب الحركة', stockAfter: 3 })]) }),
    );
    await page.route('**/api/v1/admin/books/2/stock-adjustments', (route) =>
      route.fulfill({ json: movement({ quantity: 10, stockAfter: 13 }), status: 201 }),
    );

    return queries;
  }

  test('lists the books with the server numbers and filters by low stock', async ({ page }) => {
    await signIn(page, PERMS);

    const queries = await serveList(page);

    await page.goto('/admin/stock');

    await expect(page.getByRole('heading', { name: stock.title, level: 1 })).toBeVisible();
    await expect(page.getByText('كتاب 2').first()).toBeVisible();
    await expect(page.locator('[data-tone=low]')).toHaveCount(1);
    await expect(page.locator('[data-tone=out]')).toHaveCount(1);
    // the «أبلغني» column shows the API's open request count, and a dash when there is none
    await expect(page.getByText(stock.waiting.replace('{count}', '12'))).toHaveCount(1);
    // the low-stock card is the API's own total
    await expect(page.getByText('9', { exact: true }).first()).toBeVisible();

    await page.getByRole('combobox').selectOption('low');
    await expect.poll(() => queries.some((query) => query.includes('lowStock=true'))).toBe(true);
  });

  test('adjusts from a row and opens the log of a book', async ({ page }) => {
    await signIn(page, PERMS);
    await serveList(page);
    await page.goto('/admin/stock');

    await page.getByRole('button', { name: `${stock.history}: كتاب 2` }).click();
    await expect(page.getByText('سبب الحركة')).toBeVisible();
    await expect(page.getByText(/المخزون بعدها: 3/)).toBeVisible();

    await page.getByRole('button', { name: `${stock.adjust}: كتاب 2` }).click();

    const dialog = page.getByRole('dialog');

    await dialog.getByLabel(startsWith(dialogCopy.quantity)).fill('10');
    await dialog.getByLabel(startsWith(dialogCopy.reason)).fill('شحنة');
    await dialog.getByRole('button', { name: dialogCopy.submit }).click();

    await expect(page.getByText(dialogCopy.saved.replace('{stockAfter}', '13'))).toBeVisible();
  });
});
