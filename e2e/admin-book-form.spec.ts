import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session, the three option lists and the book endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.bookForm;
const PROBLEM = 'application/problem+json';

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

function details(over: Record<string, unknown> = {}) {
  return {
    authors: [{ authorId: 7, displayOrder: 0, name: 'سامي الحكيم', role: 'Author' }],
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
    status: 'Draft',
    stockQuantity: 42,
    title: 'ظلال الحكاية',
    updatedAt: null,
    ...over,
  };
}

const paged = (items: unknown[]) => ({
  items,
  page: 1,
  pageSize: 100,
  totalCount: items.length,
  totalPages: 1,
});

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
    route.fulfill({ json: paged([{ id: 7, name: 'سامي الحكيم' }]) }),
  );
  await page.route('**/api/v1/categories', (route) =>
    route.fulfill({
      json: [{ bookCount: 0, children: [], id: 30, imageUrl: null, name: 'روايات', slug: 'n' }],
    }),
  );
  await page.route('**/api/v1/admin/publishers?*', (route) =>
    route.fulfill({ json: paged([{ id: 3, name: 'دار الأسمى' }]) }),
  );
}

async function fillCreate(page: Page) {
  await page.getByLabel(startsWith(copy.fields.title)).fill('كتاب جديد');
  await page.getByLabel(startsWith(copy.fields.internalCode)).fill('AS-9');
  await page.getByLabel(startsWith(copy.fields.price)).fill('99.5');
  await page.getByLabel(startsWith(copy.fields.publisher)).selectOption({ label: 'دار الأسمى' });
}

test.describe('admin book form', () => {
  test('creates a book, then lands on its edit page', async ({ page }) => {
    await signIn(page, ['Books.Edit', 'Books.Create']);
    await page.route('**/api/v1/admin/books/5', (route) => route.fulfill({ json: details() }));
    await page.route('**/api/v1/admin/books', (route) =>
      route.fulfill({ json: details(), status: 201 }),
    );
    await page.goto('/admin/books/new');
    await fillCreate(page);
    await page.getByRole('button', { name: copy.save }).first().click();

    await expect(page).toHaveURL(/\/admin\/books\/5$/);
    await expect(page.getByLabel(startsWith(copy.fields.internalCode))).toHaveValue('AS-0142');
    // Without Books.EditPrice the price card is not drawn; stock is the server's number: a read-only box, no stock buttons.
    await expect(page.getByLabel(startsWith(copy.fields.price))).toHaveCount(0);
    await expect(page.getByLabel(startsWith(copy.fields.quantity))).toHaveAttribute('readonly', '');
  });

  test('shows a taken ISBN under its own box and keeps the page', async ({ page }) => {
    await signIn(page, ['Books.Edit', 'Books.Create']);
    await page.route('**/api/v1/admin/books', (route) =>
      route.fulfill({
        body: JSON.stringify({
          code: 'books_isbn_taken',
          status: 409,
          title: 'x',
          type: 'about:blank',
        }),
        contentType: PROBLEM,
        status: 409,
      }),
    );
    await page.goto('/admin/books/new');
    await fillCreate(page);
    await page.getByRole('button', { name: copy.save }).first().click();

    await expect(page.getByText(messages.apiErrors.adminCodes.books_isbn_taken)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/books\/new$/);
  });

  test('saves an edit with the row version and stays on the page', async ({ page }) => {
    let sent = '';

    await signIn(page, ['Books.Edit']);
    await page.route('**/api/v1/admin/books/5', async (route) => {
      if (route.request().method() === 'PUT') {
        sent = route.request().postData() ?? '';

        return route.fulfill({
          json: details({ rowVersion: 'AAAAAAAAB9I=', title: 'عنوان معدل' }),
        });
      }

      return route.fulfill({ json: details() });
    });
    await page.goto('/admin/books/5');
    await page.getByLabel(startsWith(copy.fields.title)).fill('عنوان معدل');
    await page.getByRole('button', { name: copy.save }).first().click();

    await expect(page.getByText(copy.saved)).toBeVisible();
    expect(sent).toContain('AAAAAAAAB9E=');
    expect(sent).not.toContain('name="price"');
    await expect(page).toHaveURL(/\/admin\/books\/5$/);
  });
});
