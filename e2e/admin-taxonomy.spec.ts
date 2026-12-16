import { expect, test, type Page } from '@playwright/test';

import messages from '../src/i18n/messages/ar.json';

// No real API: the session and the taxonomy endpoints are answered by the test.
const HINT_COOKIE = 'alasma_has_session';
const copy = messages.admin.taxonomy;
const PROBLEM = 'application/problem+json';
const PERMS = ['Authors.Manage', 'Categories.Manage', 'Publishers.Manage'];

type Json = Record<string, unknown>;

function author(over: Json = {}): Json {
  return {
    booksCount: 3,
    createdAt: '2026-10-01T10:00:00Z',
    fullBio: 'سيرة',
    hasPage: true,
    id: 7,
    isDeleted: false,
    isHouseAuthor: false,
    name: 'سامي الحكيم',
    photoUrl: null,
    shortBio: 'روائي',
    slug: 'sami',
    socialLinks: null,
    updatedAt: null,
    userId: null,
    ...over,
  };
}

function category(id: number, parentId: number | null, order: number, name: string): Json {
  return {
    booksCount: 4,
    childrenCount: 0,
    createdAt: '2026-10-01T10:00:00Z',
    displayOrder: order,
    id,
    imageUrl: null,
    isActive: true,
    name,
    parentId,
    slug: `c${id}`,
    updatedAt: null,
  };
}

function paged(items: Json[]): Json {
  return {
    hasNextPage: false,
    hasPreviousPage: false,
    items,
    page: 1,
    pageSize: 20,
    totalCount: items.length,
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
}

test.describe('authors', () => {
  test('lists authors and shows the API reason when a delete is refused', async ({ page }) => {
    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/authors?**', (route) =>
      route.fulfill({ json: paged([author()]) }),
    );
    await page.route('**/api/v1/admin/authors/7', (route) =>
      route.fulfill({
        body: JSON.stringify({
          code: 'authors_has_books',
          status: 409,
          title: 'x',
          type: 'about:blank',
        }),
        contentType: PROBLEM,
        status: 409,
      }),
    );
    await page.goto('/admin/authors');
    await expect(page.getByRole('heading', { name: copy.authors.title })).toBeVisible();
    await page
      .getByRole('button', { name: `${copy.delete} سامي الحكيم` })
      .first()
      .click();
    await page.getByRole('alertdialog').getByRole('button', { name: copy.confirmDelete }).click();
    await expect(page.getByText(messages.apiErrors.adminCodes.authors_has_books)).toBeVisible();
  });

  test('edits an author with a PUT and shows the saved author', async ({ page }) => {
    await signIn(page, PERMS);

    const bodies: Json[] = [];

    await page.route('**/api/v1/admin/authors/7', async (route) => {
      const isPut = route.request().method() === 'PUT';

      if (isPut) bodies.push(route.request().postDataJSON() as Json);

      await route.fulfill({ json: author(isPut ? { name: 'سامي الجديد' } : {}) });
    });
    await page.goto('/admin/authors/7');

    const name = page.getByLabel(/^اسم المؤلف/);

    await expect(name).toHaveValue('سامي الحكيم');
    await name.fill('سامي الجديد');
    await page.getByRole('button', { name: messages.admin.taxonomy.save }).first().click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toMatchObject({ name: 'سامي الجديد', unlinkUser: false });
  });
});

test.describe('categories', () => {
  test('starts collapsed and opens a parent with its button', async ({ page }) => {
    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/categories', (route) =>
      route.fulfill({
        json: [
          category(1, null, 0, 'روايات'),
          category(2, null, 1, 'شعر'),
          category(3, 1, 0, 'تاريخية'),
        ],
      }),
    );
    await page.goto('/admin/categories');

    const toggle = page.getByRole('button', { name: `${copy.categories.expand} روايات` }).first();

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('تاريخية')).toHaveCount(0);
    await toggle.click();
    await expect(page.getByText('تاريخية').first()).toBeVisible();
  });

  test('moves a category down with the full sibling list', async ({ page }) => {
    await signIn(page, PERMS);

    const bodies: Json[] = [];

    await page.route('**/api/v1/admin/categories', (route) =>
      route.fulfill({
        json: [
          category(1, null, 0, 'روايات'),
          category(2, null, 1, 'شعر'),
          category(3, 1, 0, 'تاريخية'),
        ],
      }),
    );
    await page.route('**/api/v1/admin/categories/reorder', async (route) => {
      bodies.push(route.request().postDataJSON() as Json);
      await route.fulfill({ status: 204 });
    });
    await page.goto('/admin/categories');
    await page
      .getByRole('button', { name: `${copy.categories.moveDown} روايات` })
      .first()
      .click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toEqual({ categoryIds: [2, 1], parentId: null });
  });
});

test.describe('publishers', () => {
  test('shows the API message when a second own house is refused', async ({ page }) => {
    await signIn(page, PERMS);
    await page.route('**/api/v1/admin/publishers?**', (route) =>
      route.fulfill({ json: paged([]) }),
    );
    await page.route('**/api/v1/admin/publishers', (route) =>
      route.fulfill({
        body: JSON.stringify({
          code: 'publishers_own_taken',
          status: 409,
          title: 'x',
          type: 'about:blank',
        }),
        contentType: PROBLEM,
        status: 409,
      }),
    );
    await page.goto('/admin/publishers');
    await page.getByLabel(/^اسم الناشر/).fill('دار جديدة');
    await page.getByRole('switch').click();
    await page.getByRole('button', { name: copy.save }).click();
    await expect(page.getByText(messages.apiErrors.adminCodes.publishers_own_taken)).toBeVisible();
  });
});
