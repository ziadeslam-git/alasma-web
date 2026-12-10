import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the option lists and the book endpoints are answered by the test, which also keeps the
// "server" copy of the book so a PATCH / DELETE / POST changes what the next GET answers.
const HINT_COOKIE = 'alasma_has_session';
const form = messages.admin.bookForm;
const ops = messages.admin.bookOps;
const PROBLEM = 'application/problem+json';
const ALL = ['Books.Edit', 'Books.EditPrice', 'Books.Delete'];

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

function image(id: number, order: number) {
  return {
    altText: `alt ${id}`,
    displayOrder: order,
    id,
    imageUrl: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='30' height='40'/%3E`,
    isPrimary: order === 0,
    publicId: `p${id}`,
  };
}

type Book = Record<string, unknown>;

function details(over: Book = {}): Book {
  return {
    authors: [{ authorId: 7, displayOrder: 0, name: 'سامي الحكيم', role: 'Author' }],
    categories: [{ categoryId: 30, isPrimary: true, name: 'روايات' }],
    coverImageUrl: null,
    coverImagePublicId: null,
    coverType: 'Hardcover',
    createdAt: '2026-10-01T10:00:00Z',
    description: '',
    discountPercent: 20,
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
    route.fulfill({
      json: {
        items: [{ id: 7, name: 'سامي الحكيم' }],
        page: 1,
        pageSize: 100,
        totalCount: 1,
        totalPages: 1,
      },
    }),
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

// The book the "API" holds. GET answers with it; a test changes it inside the handler of the operation.
async function serveBook(page: Page, initial: Book = {}) {
  const state = { book: details(initial) };

  await page.route('**/api/v1/admin/books/5', (route) => {
    if (route.request().method() === 'DELETE') {
      state.book = details({ ...state.book, isDeleted: true });

      return route.fulfill({ status: 204 });
    }

    return route.fulfill({ json: state.book });
  });

  return state;
}

test.describe('admin book operations', () => {
  test('changes the price after the before → after question', async ({ page }) => {
    await signIn(page, ALL);

    const state = await serveBook(page);
    let body: Record<string, unknown> | null = null;

    await page.route('**/api/v1/admin/books/5/price', (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      state.book = details({ discountPercent: 10, price: 180, rowVersion: 'AAAAAAAAB9I=' });

      return route.fulfill({ json: state.book });
    });
    await page.goto('/admin/books/5');
    await page.getByLabel(startsWith(form.fields.price)).fill('180');
    await page.getByLabel(startsWith(form.fields.discount)).fill('10');
    await page.getByRole('button', { name: ops.price.save }).click();

    const dialog = page.getByRole('alertdialog');

    await expect(dialog).toContainText(ops.price.confirmTitle);
    await expect(dialog).toContainText('←');
    expect(body).toBeNull();

    await dialog.getByRole('button', { name: ops.price.confirm }).click();

    await expect(page.getByText(ops.price.saved)).toBeVisible();
    expect(body).toEqual({
      discountEndsAt: null,
      discountPercent: 10,
      discountStartsAt: null,
      price: 180,
      rowVersion: 'AAAAAAAAB9E=',
    });
    await expect(page.getByLabel(startsWith(form.fields.price))).toHaveValue('180');
  });

  test('hides the status of a book with the publish switch', async ({ page }) => {
    await signIn(page, ALL);

    const state = await serveBook(page);
    let body: Record<string, unknown> | null = null;

    await page.route('**/api/v1/admin/books/5/status', (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      state.book = details({ rowVersion: 'AAAAAAAAB9I=', status: 'Hidden' });

      return route.fulfill({ json: state.book });
    });
    await page.goto('/admin/books/5');
    // A controlled switch: it flips only after the PATCH answers, so click (uncheck would wait for an instant flip).
    await page.getByRole('checkbox', { name: form.fields.published }).click();

    await expect(page.getByText(ops.status.saved)).toBeVisible();
    await expect(page.getByRole('checkbox', { name: form.fields.published })).not.toBeChecked();
    expect(body).toEqual({ rowVersion: 'AAAAAAAAB9E=', status: 'Hidden' });
  });

  test('stops a ninth image before the API is asked', async ({ page }) => {
    await signIn(page, ALL);
    await serveBook(page, {
      images: Array.from({ length: 8 }, (_, index) => image(index + 1, index)),
    });
    await page.goto('/admin/books/5');

    await expect(page.getByText('8 من 8')).toBeVisible();
    await expect(page.getByText(ops.images.limit.replace('{max}', '8'))).toBeVisible();
    await expect(page.getByLabel(ops.images.add)).toHaveCount(0);
  });

  test('reorders the images by sending every id', async ({ page }) => {
    await signIn(page, ALL);

    const state = await serveBook(page, { images: [image(1, 0), image(2, 1)] });
    let body: Record<string, unknown> | null = null;

    await page.route('**/api/v1/admin/books/5/images/order', (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      state.book = details({ images: [image(2, 0), image(1, 1)] });

      return route.fulfill({ status: 200 });
    });
    await page.goto('/admin/books/5');
    await page.getByRole('button', { name: `${ops.images.moveLater} 1` }).click();

    await expect(page.getByText(ops.images.reordered)).toBeVisible();
    expect(body).toEqual({ imageIds: [2, 1] });
  });

  test('deletes a book after the question, then restores it', async ({ page }) => {
    await signIn(page, ALL);

    const state = await serveBook(page);

    await page.route('**/api/v1/admin/books/5/restore', (route) => {
      state.book = details({ isDeleted: false });

      return route.fulfill({ json: { id: 5 } });
    });
    await page.goto('/admin/books/5');
    await page.getByRole('button', { name: ops.delete.button }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: ops.delete.confirm }).click();

    await expect(page.getByRole('button', { name: ops.delete.restore })).toBeVisible();
    await expect(page.getByText(ops.delete.badge).first()).toBeVisible();

    await page.getByRole('button', { name: ops.delete.restore }).click();

    await expect(page.getByRole('button', { name: ops.delete.button })).toBeVisible();
  });

  test('shows the Arabic message of a stale rowVersion in the price card', async ({ page }) => {
    await signIn(page, ALL);
    await serveBook(page);
    await page.route('**/api/v1/admin/books/5/price', (route) =>
      route.fulfill({
        body: JSON.stringify({
          code: 'books_concurrency_conflict',
          status: 409,
          title: 'x',
          type: 'about:blank',
        }),
        contentType: PROBLEM,
        status: 409,
      }),
    );
    await page.goto('/admin/books/5');
    await page.getByLabel(startsWith(form.fields.price)).fill('99');
    await page.getByRole('button', { name: ops.price.save }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: ops.price.confirm }).click();

    await expect(
      page.getByText(messages.apiErrors.adminCodes.books_concurrency_conflict),
    ).toBeVisible();
  });

  test('does not draw the price and delete cards without their permissions', async ({ page }) => {
    await signIn(page, ['Books.Edit']);
    await serveBook(page);
    await page.goto('/admin/books/5');

    await expect(page.getByLabel(startsWith(form.fields.title))).toBeVisible();
    await expect(page.getByRole('button', { name: ops.price.save })).toHaveCount(0);
    await expect(page.getByRole('button', { name: ops.delete.button })).toHaveCount(0);
  });
});
